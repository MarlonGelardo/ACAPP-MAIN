using System;
using dotnet8_acapp_api.DTOs.Incoming;
using dotnet8_acapp_api.DTOs.Outcoming;

namespace dotnet8_acapp_api.Services;

public interface IAuthService
{
    Task<LoginResponse>       LoginAsync(LoginRequest request);
    Task<RegisterResponse>    RegisterAsync(RegisterRequest request);
    Task<List<UserDto>>       GetAllUsersAsync();
    Task<UserDto?>            UpdateRoleAsync(int userId, UpdateRoleRequest request);
}
