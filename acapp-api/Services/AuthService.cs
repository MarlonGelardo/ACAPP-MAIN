using dotnet8_acapp_api.DTOs.Incoming;
using dotnet8_acapp_api.DTOs.Outcoming;
using Microsoft.EntityFrameworkCore;
using acapp_api.Models;
using Microsoft.AspNetCore.Identity;
using acapp_api.Data;
using dotnet8_acapp_api.Services;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Globalization;
using Microsoft.IdentityModel.Tokens;

namespace acapp_api.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _DbContext;
    private readonly IPasswordHasher<User> _passwordHasher;
    private readonly IConfiguration _configuration;
    private readonly IRegistrationEmailVerificationService _registrationEmailVerificationService;

    public AuthService(
        AppDbContext dbContext,
        IPasswordHasher<User> passwordHasher,
        IConfiguration configuration,
        IRegistrationEmailVerificationService registrationEmailVerificationService)
    {
        _DbContext = dbContext;
        _passwordHasher = passwordHasher;
        _configuration = configuration;
        _registrationEmailVerificationService = registrationEmailVerificationService;
    }

    public async Task<LoginResponse> LoginAsync(LoginRequest request)
    {
        // Check by email OR username
        var user = await _DbContext.Users.FirstOrDefaultAsync(
            u => u.Email == request.Identifier || u.Username == request.Identifier);

        if (user == null)
        {
            return new LoginResponse
            {
                Token = string.Empty,
                Message = "Invalid email or password",
                Expiration = DateTime.UtcNow,
                Role = string.Empty
            };
        }

        var isPasswordValid = _passwordHasher.VerifyHashedPassword(
            user, user.PasswordHash, request.Password) != PasswordVerificationResult.Failed;

        if (!isPasswordValid)
        {
            return new LoginResponse
            {
                Token = string.Empty,
                Message = "Invalid email or password",
                Expiration = DateTime.UtcNow,
                Role = string.Empty
            };
        }

        if (await IsPendingApprovalAsync(user.Id))
        {
            return new LoginResponse
            {
                Token = string.Empty,
                Message = "Your email is verified. Your account is waiting for an administrator to approve it before you can sign in.",
                Expiration = DateTime.UtcNow,
                Role = user.Role,
                AccountStatus = "PendingApproval",
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email,
            };
        }

        if (await IsRejectedRegistrationAsync(user.Id))
        {
            return new LoginResponse
            {
                Token = string.Empty,
                Message = "Your account registration was not approved. Please contact an administrator if you believe this is a mistake.",
                Expiration = DateTime.UtcNow,
                Role = string.Empty,
            };
        }

        if (!user.IsActive)
        {
            return new LoginResponse
            {
                Token = string.Empty,
                Message = "This account is inactive. Contact an administrator if you need access restored.",
                Expiration = DateTime.UtcNow,
                Role = string.Empty,
            };
        }

        AddUserActivity(user, user, "SignedIn", "Successful sign-in.");
        await _DbContext.SaveChangesAsync();

        var expiresAt = DateTime.UtcNow.AddHours(1);
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, $"{user.FirstName} {user.LastName}".Trim()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role),
        };
        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:SecretKey"]!)),
            SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: expiresAt,
            signingCredentials: credentials);

        return new LoginResponse
        {
            Token = new JwtSecurityTokenHandler().WriteToken(token),
            Message = "Login successful",
            Expiration = expiresAt,
            Role = user.Role
        };
    }

    public async Task<RegisterResponse> RegisterAsync(
        RegisterRequest request,
        CancellationToken cancellationToken)
    {
        var role = request.Role.Trim();
        if (role != "Student" && role != "Faculty")
            throw new ArgumentException("Only student and faculty registration is allowed.");

        var email = request.Email.Trim();
        var normalizedEmail = email.ToLowerInvariant();
        var username = request.Username.Trim();
        if (role == "Student" && (string.IsNullOrWhiteSpace(request.Department) || request.Department.Trim().Equals("Other", StringComparison.OrdinalIgnoreCase)))
            throw new ArgumentException("Student department is required.");
        if (role == "Student" && request.YearLevel is not (>= 1 and <= 4))
            throw new ArgumentException("Student year level must be from 1st to 4th year.");
        var emailInUse = await _DbContext.Users.AnyAsync(
            user => user.Email.ToLower() == normalizedEmail,
            cancellationToken);
        if (emailInUse)
            throw new ArgumentException("Email already in use.");

        var usernameInUse = await _DbContext.Users.AnyAsync(
            user => user.Username.ToLower() == username.ToLower(),
            cancellationToken);
        if (usernameInUse)
            throw new ArgumentException("Username already in use.");

        if (!await _registrationEmailVerificationService.TryConsumeCodeAsync(
                email,
                request.VerificationCode,
                cancellationToken))
        {
            throw new ArgumentException("The email verification code is invalid or expired.");
        }

        var newUser = new User
        {
            FirstName = FormatPersonName(request.FirstName),
            LastName  = FormatPersonName(request.LastName),
            Username  = username,
            PhoneNumber = request.PhoneNumber.Trim(),
            Email     = email,
            Role      = role,
            StudentStatus = "Regular",
            YearLevel = role == "Student" ? request.YearLevel : null,
            Department = role == "Student" ? request.Department.Trim() : string.Empty,
            IsActive = false,
        };

        newUser.PasswordHash = _passwordHasher.HashPassword(newUser, request.Password);

        await using var transaction = await _DbContext.Database.BeginTransactionAsync(cancellationToken);
        _DbContext.Users.Add(newUser);
        await _DbContext.SaveChangesAsync(cancellationToken);
        AddUserActivity(newUser, newUser, "AccountRegistered", "Registered through self-service.");
        await _DbContext.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return new RegisterResponse
        {
            Id      = newUser.Id,
            Message = "Email verified. Your account is pending administrator approval.",
        };
    }

    public async Task<List<UserDto>> GetAllUsersAsync()
    {
        var users = await _DbContext.Users
            .AsNoTracking()
            .Select(user => new UserDto
            {
                Id = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Username = user.Username,
                PhoneNumber = user.PhoneNumber,
                Email = user.Email,
                Role = user.Role,
                SubRole = "none",
                IsActive = user.IsActive,
                CreatedAt = user.CreatedAt,
            })
            .ToListAsync();

        // SQL datetime2 values do not carry timezone metadata. User CreatedAt
        // values are written in UTC, so mark them explicitly before JSON output
        // to keep the dashboard's relative timestamps accurate in browsers.
        foreach (var user in users)
            user.CreatedAt = DateTime.SpecifyKind(user.CreatedAt, DateTimeKind.Utc);

        if (users.Count == 0) return users;

        var userIds = users.Select(user => user.Id).ToArray();

        var accountEvents = await _DbContext.UserActivityEvents
            .AsNoTracking()
            .Where(activity => userIds.Contains(activity.TargetUserId)
                && (activity.Action == "AccountRegistered"
                    || activity.Action == "AccountApproved"
                    || activity.Action == "AccountRejected"
                    || activity.Action == "AccountReactivated"
                    || activity.Action == "AccountDeactivated"))
            .OrderByDescending(activity => activity.OccurredAtUtc)
            .ThenByDescending(activity => activity.Id)
            .Select(activity => new { activity.TargetUserId, activity.Action, activity.OccurredAtUtc })
            .ToListAsync();
        var latestStatusByUser = accountEvents
            .GroupBy(activity => activity.TargetUserId)
            .ToDictionary(group => group.Key, group => group.First());
        var latestRegistrationByUser = accountEvents
            .Where(activity => activity.Action == "AccountRegistered")
            .GroupBy(activity => activity.TargetUserId)
            .ToDictionary(group => group.Key, group => group.First().OccurredAtUtc);
        foreach (var user in users)
        {
            if (latestStatusByUser.TryGetValue(user.Id, out var latestStatus))
            {
                if (latestRegistrationByUser.TryGetValue(user.Id, out var registeredAt))
                    user.RegistrationAtUtc = DateTime.SpecifyKind(registeredAt, DateTimeKind.Utc);
                user.RequiresApproval = latestStatus.Action == "AccountRegistered";
            }
        }

        return users;
    }

    public async Task<List<UserActivityDto>> GetUserActivityAsync(int limit)
    {
        var boundedLimit = Math.Clamp(limit, 1, 500);
        var activities = await _DbContext.UserActivityEvents
            .AsNoTracking()
            .OrderByDescending(activity => activity.OccurredAtUtc)
            .ThenByDescending(activity => activity.Id)
            .Take(boundedLimit)
            .Select(activity => new UserActivityDto
            {
                Id = activity.Id,
                ActorUserId = activity.ActorUserId,
                ActorUsername = activity.ActorUsername,
                ActorRole = activity.ActorRole,
                TargetUserId = activity.TargetUserId,
                TargetUsername = activity.TargetUsername,
                TargetRole = activity.TargetRole,
                Action = activity.Action,
                Details = activity.Details,
                OccurredAtUtc = activity.OccurredAtUtc,
            })
            .ToListAsync();
        // SQL datetime2 stores no timezone metadata. Mark these known UTC values
        // explicitly so JSON emits the UTC offset and browsers don't read them
        // as local time (which makes every event appear eight hours old).
        foreach (var activity in activities)
            activity.OccurredAtUtc = DateTime.SpecifyKind(activity.OccurredAtUtc, DateTimeKind.Utc);
        return activities;
    }

    public async Task<UserDto> CreateAdminUserAsync(AdminCreateUserRequest request, int adminUserId)
    {
        var firstName = FormatPersonName(request.FirstName);
        var lastName = FormatPersonName(request.LastName);
        var username = request.Username.Trim();
        var email = request.Email.Trim();
        var role = request.Role.Trim();
        ValidateUserFields(firstName, lastName, username, email, role);

        if (await _DbContext.Users.AnyAsync(user =>
                user.Username.ToLower() == username.ToLower() || user.Email.ToLower() == email.ToLower()))
            throw new ArgumentException("That username or email is already in use.");

        var actor = await GetActivityActorAsync(adminUserId);
        var user = new User
        {
            FirstName = firstName,
            LastName = lastName,
            Username = username,
            PhoneNumber = request.PhoneNumber.Trim(),
            Email = email,
            Role = role,
            SubRole = "none",
            IsActive = true,
        };
        user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);
        await using var transaction = await _DbContext.Database.BeginTransactionAsync();
        _DbContext.Users.Add(user);
        await _DbContext.SaveChangesAsync();
        AddUserActivity(actor, user, "AccountCreated", $"Created a {user.Role} account.");
        await _DbContext.SaveChangesAsync();
        await transaction.CommitAsync();
        return ToUserDto(user);
    }

    public async Task<UserDto?> UpdateAdminUserAsync(int userId, AdminUpdateUserRequest request, int adminUserId)
    {
        var user = await _DbContext.Users.FindAsync(userId);
        if (user == null) return null;

        if (userId == adminUserId && !request.IsActive)
            throw new InvalidOperationException("You cannot deactivate your own account.");
        if (user.IsActive && !request.IsActive && user.Role == "Admin" && await IsLastActiveAdminAsync(userId))
            throw new InvalidOperationException("The last active admin account cannot be deactivated.");

        var firstName = FormatPersonName(request.FirstName);
        var lastName = FormatPersonName(request.LastName);
        var username = request.Username.Trim();
        var email = request.Email.Trim();
        ValidateUserFields(firstName, lastName, username, email, user.Role);

        if (await _DbContext.Users.AnyAsync(account =>
                account.Id != userId &&
                (account.Username.ToLower() == username.ToLower() || account.Email.ToLower() == email.ToLower())))
            throw new ArgumentException("That username or email is already in use.");

        var actor = userId == adminUserId ? user : await GetActivityActorAsync(adminUserId);
        var wasActive = user.IsActive;
        var wasPendingApproval = await IsPendingApprovalAsync(userId);
        user.FirstName = firstName;
        user.LastName = lastName;
        user.Username = username;
        user.PhoneNumber = request.PhoneNumber.Trim();
        user.Email = email;
        user.IsActive = request.IsActive;
        user.UpdatedAt = DateTime.UtcNow;
        var action = wasActive == user.IsActive
            ? "AccountUpdated"
            : user.IsActive
                ? wasPendingApproval ? "AccountApproved" : "AccountReactivated"
                : "AccountDeactivated";
        var details = action switch
        {
            "AccountApproved" => "Approved the pending self-service registration.",
            "AccountReactivated" => "Reactivated the account.",
            "AccountDeactivated" => "Deactivated the account.",
            _ => "Updated account details.",
        };
        AddUserActivity(actor, user, action, details);
        await _DbContext.SaveChangesAsync();
        return ToUserDto(user, wasPendingApproval);
    }

    public async Task<UserDto?> ApproveUserAsync(int userId, int adminUserId)
    {
        var user = await _DbContext.Users.FindAsync(userId);
        if (user is null) return null;
        if (!await IsPendingApprovalAsync(userId))
            throw new InvalidOperationException("This account is not waiting for approval.");
        if (userId == adminUserId)
            throw new InvalidOperationException("You cannot approve your own account.");

        var actor = await GetActivityActorAsync(adminUserId);
        user.IsActive = true;
        user.UpdatedAt = DateTime.UtcNow;
        AddUserActivity(actor, user, "AccountApproved", "Approved the pending self-service registration.");
        await _DbContext.SaveChangesAsync();
        return ToUserDto(user);
    }

    public async Task<UserDto?> RejectUserAsync(int userId, int adminUserId)
    {
        var user = await _DbContext.Users.FindAsync(userId);
        if (user is null) return null;
        if (!await IsPendingApprovalAsync(userId))
            throw new InvalidOperationException("This account is not waiting for approval.");
        if (userId == adminUserId)
            throw new InvalidOperationException("You cannot reject your own account.");

        var actor = await GetActivityActorAsync(adminUserId);
        user.IsActive = false;
        user.UpdatedAt = DateTime.UtcNow;
        AddUserActivity(actor, user, "AccountRejected", "Rejected the self-service registration.");
        await _DbContext.SaveChangesAsync();
        return ToUserDto(user);
    }

    public async Task<bool> DeleteUserPermanentlyAsync(int userId, int adminUserId)
    {
        if (userId == adminUserId)
            throw new InvalidOperationException("You cannot permanently delete your own account.");

        var user = await _DbContext.Users.FindAsync(userId);
        if (user == null) return false;
        if (user.IsActive && user.Role == "Admin" && await IsLastActiveAdminAsync(userId))
            throw new InvalidOperationException("The last active admin account cannot be deleted.");
        if (await HasAccountReferencesAsync(userId))
            throw new InvalidOperationException("This account is linked to academic or chat records. Deactivate it instead to preserve history.");

        var actor = await GetActivityActorAsync(adminUserId);
        AddUserActivity(actor, user, "AccountDeleted", "Permanently deleted the account.");
        _DbContext.Users.Remove(user);
        try
        {
            await _DbContext.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
        {
            throw new InvalidOperationException(
                "This account is linked to academic or chat records. Deactivate it instead to preserve history.",
                ex);
        }
        return true;
    }

    public async Task<MyProfileDto?> GetMyProfileAsync(int userId)
    {
        return await _DbContext.Users
            .Where(user => user.Id == userId && user.IsActive)
            .Select(user => new MyProfileDto
            {
                Id = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Username = user.Username,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                Role = user.Role,
                StudentStatus = user.StudentStatus,
                YearLevel = user.YearLevel,
                Department = user.Department,
                AcademicDetailsConfirmedYear = user.AcademicDetailsConfirmedYear,
            })
            .SingleOrDefaultAsync();
    }

    public async Task<MyProfileDto?> UpdateMyProfileAsync(int userId, UpdateMyProfileRequest request)
    {
        var user = await _DbContext.Users.SingleOrDefaultAsync(account => account.Id == userId && account.IsActive);
        if (user == null) return null;

        var firstName = FormatPersonName(request.FirstName);
        var lastName = FormatPersonName(request.LastName);
        var username = request.Username?.Trim();
        var email = request.Email.Trim();
        if (string.IsNullOrWhiteSpace(firstName) || string.IsNullOrWhiteSpace(lastName) ||
            string.IsNullOrWhiteSpace(email))
            throw new ArgumentException("First name, last name, and email are required.");
        if (request.Username is not null && string.IsNullOrWhiteSpace(username))
            throw new ArgumentException("Username is required.");

        var emailInUse = await _DbContext.Users.AnyAsync(account =>
            account.Id != userId && account.Email.ToLower() == email.ToLower());
        if (emailInUse)
            throw new ArgumentException("That email address is already associated with another account.");

        if (username is not null)
        {
            var usernameInUse = await _DbContext.Users.AnyAsync(account =>
                account.Id != userId && account.Username.ToLower() == username.ToLower());
            if (usernameInUse)
                throw new ArgumentException("That username is already associated with another account.");

            user.Username = username;
        }

        user.FirstName = firstName;
        user.LastName = lastName;
        user.Email = email;
        if (request.PhoneNumber is not null)
            user.PhoneNumber = request.PhoneNumber.Trim();
        if (user.Role == "Student")
        {
            var studentStatus = request.StudentStatus?.Trim() ?? user.StudentStatus;
            var department = request.Department?.Trim() ?? user.Department;
            var yearLevel = request.YearLevel ?? user.YearLevel;
            if (studentStatus is not ("Regular" or "Irregular")
                || !yearLevel.HasValue || yearLevel < 1 || yearLevel > 8
                || string.IsNullOrWhiteSpace(department)
                || string.IsNullOrWhiteSpace(department)
                || department.Equals("Other", StringComparison.OrdinalIgnoreCase))
                throw new ArgumentException("Student status, year level, and department are required.");
            user.StudentStatus = studentStatus;
            user.YearLevel = yearLevel;
            user.Department = department;
            user.AcademicDetailsConfirmedYear = DateTime.UtcNow.Year;
        }
        user.UpdatedAt = DateTime.UtcNow;
        AddUserActivity(user, user, "ProfileUpdated", "Updated profile information.");
        await _DbContext.SaveChangesAsync();

        return new MyProfileDto
        {
            Id = user.Id,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Username = user.Username,
            Email = user.Email,
            PhoneNumber = user.PhoneNumber,
            Role = user.Role,
            StudentStatus = user.StudentStatus,
            YearLevel = user.YearLevel,
            Department = user.Department,
            AcademicDetailsConfirmedYear = user.AcademicDetailsConfirmedYear,
        };
    }

    public async Task<UserDto?> UpdateRoleAsync(int userId, UpdateRoleRequest request, int adminUserId)
    {
        var validRoles = new[] { "Student", "Faculty", "Admin" };
        if (!validRoles.Contains(request.Role))
            throw new ArgumentException($"Invalid role '{request.Role}'.");

        var user = await _DbContext.Users.FindAsync(userId);
        if (user == null) return null;
        if (userId == adminUserId)
            throw new InvalidOperationException("You cannot change your own account role.");
        if (user.IsActive && user.Role == "Admin" && request.Role != "Admin" && await IsLastActiveAdminAsync(userId))
            throw new InvalidOperationException("The last active admin account cannot be changed to another role.");

        var actor = await GetActivityActorAsync(adminUserId);
        var previousRole = user.Role;
        user.Role    = request.Role;
        user.SubRole = "none";
        user.UpdatedAt = DateTime.UtcNow;

        AddUserActivity(actor, user, "RoleChanged", $"Changed role from {previousRole} to {user.Role}.");
        await _DbContext.SaveChangesAsync();

        return ToUserDto(user, await IsPendingApprovalAsync(user.Id));
    }

    private async Task<bool> IsLastActiveAdminAsync(int userId) =>
        !await _DbContext.Users.AnyAsync(user => user.Id != userId && user.Role == "Admin" && user.IsActive);

    private async Task<bool> IsPendingApprovalAsync(int userId)
    {
        var latestStatus = await _DbContext.UserActivityEvents
            .Where(activity => activity.TargetUserId == userId
                && (activity.Action == "AccountRegistered"
                    || activity.Action == "AccountApproved"
                    || activity.Action == "AccountRejected"
                    || activity.Action == "AccountReactivated"
                    || activity.Action == "AccountDeactivated"))
            .OrderByDescending(activity => activity.OccurredAtUtc)
            .ThenByDescending(activity => activity.Id)
            .Select(activity => new { activity.Id, activity.Action, activity.OccurredAtUtc })
            .FirstOrDefaultAsync();

        return latestStatus?.Action == "AccountRegistered";
    }

    private async Task<bool> IsRejectedRegistrationAsync(int userId)
    {
        var latestStatus = await _DbContext.UserActivityEvents
            .Where(activity => activity.TargetUserId == userId
                && (activity.Action == "AccountRegistered"
                    || activity.Action == "AccountApproved"
                    || activity.Action == "AccountRejected"
                    || activity.Action == "AccountReactivated"
                    || activity.Action == "AccountDeactivated"))
            .OrderByDescending(activity => activity.OccurredAtUtc)
            .ThenByDescending(activity => activity.Id)
            .Select(activity => activity.Action)
            .FirstOrDefaultAsync();

        return latestStatus == "AccountRejected";
    }

    private async Task<DateTime?> GetLatestRegistrationAtUtcAsync(int userId)
    {
        var registeredAt = await _DbContext.UserActivityEvents
            .Where(activity => activity.TargetUserId == userId && activity.Action == "AccountRegistered")
            .OrderByDescending(activity => activity.OccurredAtUtc)
            .ThenByDescending(activity => activity.Id)
            .Select(activity => (DateTime?)activity.OccurredAtUtc)
            .FirstOrDefaultAsync();
        return registeredAt.HasValue ? DateTime.SpecifyKind(registeredAt.Value, DateTimeKind.Utc) : null;
    }

    private async Task<User> GetActivityActorAsync(int userId) =>
        await _DbContext.Users.SingleOrDefaultAsync(user => user.Id == userId)
        ?? throw new InvalidOperationException("The authenticated account no longer exists.");

    private void AddUserActivity(User actor, User target, string action, string details)
    {
        _DbContext.UserActivityEvents.Add(new UserActivityEvent
        {
            ActorUserId = actor.Id,
            ActorUsername = actor.Username,
            ActorRole = actor.Role,
            TargetUserId = target.Id,
            TargetUsername = target.Username,
            TargetRole = target.Role,
            Action = action,
            Details = details,
            OccurredAtUtc = DateTime.UtcNow,
        });
    }

    private async Task<bool> HasAccountReferencesAsync(int userId) =>
        await _DbContext.Classes.AnyAsync(subject => subject.FacultyId == userId || subject.ReviewedById == userId)
        || await _DbContext.SubjectEnrollments.AnyAsync(enrollment => enrollment.StudentId == userId)
        || await _DbContext.SubjectJoinRequests.AnyAsync(request =>
            request.StudentId == userId || request.ReviewedByFacultyId == userId)
        || await _DbContext.Announcements.AnyAsync(announcement => announcement.FacultyId == userId)
        || await _DbContext.GradeRecords.AnyAsync(grade => grade.StudentId == userId)
        || await _DbContext.LearningMaterials.AnyAsync(material => material.UploadedByFacultyId == userId)
        || await _DbContext.ExamSchedules.AnyAsync(exam => exam.CreatedByFacultyId == userId)
        || await _DbContext.CourseAssignments.AnyAsync(assignment => assignment.CreatedByFacultyId == userId)
        || await _DbContext.CourseAssignmentSubmissions.AnyAsync(submission => submission.StudentId == userId)
        || await _DbContext.ChatConversations.AnyAsync(conversation =>
            conversation.DirectUser1Id == userId || conversation.DirectUser2Id == userId)
        || await _DbContext.ChatConversationMembers.AnyAsync(member => member.UserId == userId)
        || await _DbContext.ChatMessages.AnyAsync(message => message.SenderId == userId);

    private static void ValidateUserFields(string firstName, string lastName, string username, string email, string role)
    {
        if (string.IsNullOrWhiteSpace(firstName) || string.IsNullOrWhiteSpace(lastName) ||
            string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(email))
            throw new ArgumentException("First name, last name, username, and email are required.");
        if (role != "Student" && role != "Faculty" && role != "Admin")
            throw new ArgumentException($"Invalid role '{role}'.");
    }

    private static string FormatPersonName(string name) =>
        CultureInfo.InvariantCulture.TextInfo.ToTitleCase(name.Trim().ToLowerInvariant());

    private static UserDto ToUserDto(User user, bool requiresApproval = false) => new()
    {
        Id = user.Id,
        FirstName = user.FirstName,
        LastName = user.LastName,
        Username = user.Username,
        Email = user.Email,
        PhoneNumber = user.PhoneNumber,
        Role = user.Role,
        SubRole = "none",
        IsActive = user.IsActive,
        CreatedAt = user.CreatedAt,
        RequiresApproval = requiresApproval,
    };
}
