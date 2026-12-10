using System;
using dotnet8_acapp_api.DTOs.Incoming;
using dotnet8_acapp_api.DTOs.Outcoming;

namespace dotnet8_acapp_api.Services;

public interface IAuthService
{
    Task<LoginResponse>       LoginAsync(LoginRequest request);
    Task<RegisterResponse>    RegisterAsync(RegisterRequest request, CancellationToken cancellationToken);
    Task<List<UserDto>>       GetAllUsersAsync();
    Task<List<UserActivityDto>> GetUserActivityAsync(int limit);
    Task<UserDto>             CreateAdminUserAsync(AdminCreateUserRequest request, int adminUserId);
    Task<UserDto?>            UpdateAdminUserAsync(int userId, AdminUpdateUserRequest request, int adminUserId);
    Task<UserDto?>            ApproveUserAsync(int userId, int adminUserId);
    Task<UserDto?>            RejectUserAsync(int userId, int adminUserId);
    Task<bool>                DeleteUserPermanentlyAsync(int userId, int adminUserId);
    Task<MyProfileDto?>       GetMyProfileAsync(int userId);
    Task<MyProfileDto?>       UpdateMyProfileAsync(int userId, UpdateMyProfileRequest request);
    Task<UserDto?>            UpdateRoleAsync(int userId, UpdateRoleRequest request, int adminUserId);
}
