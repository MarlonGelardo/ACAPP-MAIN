using dotnet8_acapp_api.DTOs.Incoming;
using dotnet8_acapp_api.DTOs.Outcoming;
using Microsoft.EntityFrameworkCore;
using acapp_api.Models;
using Microsoft.AspNetCore.Identity;
using acapp_api.Data;
using dotnet8_acapp_api.Services;

namespace acapp_api.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _DbContext;
    private readonly IPasswordHasher<User> _passwordHasher;

    public AuthService(AppDbContext dbContext, IPasswordHasher<User> passwordHasher)
    {
        _DbContext = dbContext;
        _passwordHasher = passwordHasher;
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

        return new LoginResponse
        {
            Token = "EXAMPLE_TOKEN",
            Message = "Login successful",
            Expiration = DateTime.UtcNow.AddHours(1),
            Role = user.Role
        };
    }

    public async Task<RegisterResponse> RegisterAsync(RegisterRequest request)
    {
        var existingUser = await _DbContext.Users.FirstOrDefaultAsync(
            u => u.Email == request.Email || u.Username == request.Username);

        if (existingUser != null)
        {
            throw new ArgumentException("Email or username already exists");
        }

        var newUser = new User
        {
            FirstName = request.FirstName,
            LastName  = request.LastName,
            Username  = request.Username,
            Email     = request.Email,
            Role      = request.Role,
        };

        newUser.PasswordHash = _passwordHasher.HashPassword(newUser, request.Password);

        _DbContext.Users.Add(newUser);
        await _DbContext.SaveChangesAsync();

        return new RegisterResponse
        {
            Id      = newUser.Id,
            Message = "Registration successful"
        };
    }

    public async Task<List<UserDto>> GetAllUsersAsync()
    {
        return await _DbContext.Users
            .Select(u => new UserDto
            {
                Id        = u.Id,
                FirstName = u.FirstName,
                LastName  = u.LastName,
                Username  = u.Username,
                Email     = u.Email,
                Role      = u.Role,
                SubRole   = u.SubRole,
                IsActive  = u.IsActive,
            })
            .ToListAsync();
    }

    public async Task<UserDto?> UpdateRoleAsync(int userId, UpdateRoleRequest request)
    {
        var validRoles = new[] { "Student", "Faculty", "Admin" };
        if (!validRoles.Contains(request.Role))
            throw new ArgumentException($"Invalid role '{request.Role}'.");

        var user = await _DbContext.Users.FindAsync(userId);
        if (user == null) return null;

        user.Role    = request.Role;
        user.SubRole = request.SubRole ?? "none";
        user.UpdatedAt = DateTime.UtcNow;

        await _DbContext.SaveChangesAsync();

        return new UserDto
        {
            Id        = user.Id,
            FirstName = user.FirstName,
            LastName  = user.LastName,
            Username  = user.Username,
            Email     = user.Email,
            Role      = user.Role,
            SubRole   = user.SubRole,
            IsActive  = user.IsActive,
        };
    }
}
