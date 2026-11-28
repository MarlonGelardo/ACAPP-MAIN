using System;
using acapp_api.Models;
using Microsoft.EntityFrameworkCore;

namespace acapp_api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
                {
                    modelBuilder.Entity<User>(entity =>
                    {
                        entity.HasKey(u => u.Id);
                        entity.Property(u => u.Id).ValueGeneratedOnAdd();
                        entity.Property(u => u.FirstName).IsRequired().HasMaxLength(100);
                        entity.Property(u => u.LastName).IsRequired().HasMaxLength(100);
                        entity.Property(u => u.Username).IsRequired().HasMaxLength(50);
                        entity.Property(u => u.Email).IsRequired().HasMaxLength(256);
                        entity.Property(u => u.PasswordHash).IsRequired();
                        entity.Property(u => u.Role).IsRequired().HasMaxLength(20);
                        entity.Property(u => u.SubRole).HasMaxLength(20).HasDefaultValue("none");
                        entity.HasIndex(u => u.Username).IsUnique();
                        entity.HasIndex(u => u.Email).IsUnique();
                    });
                }
            }
        }