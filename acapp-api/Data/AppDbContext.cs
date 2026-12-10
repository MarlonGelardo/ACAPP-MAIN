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
                public DbSet<UserActivityEvent> UserActivityEvents { get; set; }
                public DbSet<Subject> Classes { get; set; }
                public DbSet<SubjectEnrollment> SubjectEnrollments { get; set; }
                public DbSet<SubjectJoinRequest> SubjectJoinRequests { get; set; }
                public DbSet<Announcement> Announcements { get; set; }
                public DbSet<GradeRecord> GradeRecords { get; set; }
                public DbSet<SubjectGrade> SubjectGrades { get; set; }
                public DbSet<LearningMaterial> LearningMaterials { get; set; }
                public DbSet<ExamSchedule> ExamSchedules { get; set; }
                public DbSet<CourseAssignment> CourseAssignments { get; set; }
                public DbSet<CourseAssignmentSubmission> CourseAssignmentSubmissions { get; set; }
                public DbSet<ChatConversation> ChatConversations { get; set; }
                public DbSet<ChatConversationMember> ChatConversationMembers { get; set; }
                public DbSet<ChatMessage> ChatMessages { get; set; }
                public DbSet<ChatAttachment> ChatAttachments { get; set; }
                public DbSet<NotificationReadState> NotificationReadStates { get; set; }
                public DbSet<EmailVerificationCode> EmailVerificationCodes { get; set; }
                public DbSet<GmailOAuthCredential> GmailOAuthCredentials { get; set; }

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
                        entity.Property(u => u.PhoneNumber).IsRequired().HasMaxLength(30);
                        entity.Property(u => u.PasswordHash).IsRequired();
                        entity.Property(u => u.Role).IsRequired().HasMaxLength(20);
                        entity.Property(u => u.SubRole).HasMaxLength(20).HasDefaultValue("none");
                        entity.Property(u => u.IsActive)
                            .IsRequired()
                            .HasDefaultValue(true)
                            .HasSentinel(true);
                        entity.Property(u => u.StudentStatus).IsRequired().HasMaxLength(20).HasDefaultValue("Regular");
                        entity.Property(u => u.Department).IsRequired().HasMaxLength(100).HasDefaultValue("");
                        entity.Property(u => u.AcademicDetailsConfirmedYear);
                        entity.Property(u => u.ProfileImage).HasColumnType("varbinary(max)");
                        entity.Property(u => u.ProfileImageContentType).HasMaxLength(100);
                        entity.HasIndex(u => u.Username).IsUnique();
                        entity.HasIndex(u => u.Email).IsUnique();
                    });

                    modelBuilder.Entity<UserActivityEvent>(entity =>
                    {
                        entity.HasKey(activity => activity.Id);
                        entity.Property(activity => activity.ActorUsername).IsRequired().HasMaxLength(50);
                        entity.Property(activity => activity.ActorRole).IsRequired().HasMaxLength(20);
                        entity.Property(activity => activity.TargetUsername).IsRequired().HasMaxLength(50);
                        entity.Property(activity => activity.TargetRole).IsRequired().HasMaxLength(20);
                        entity.Property(activity => activity.Action).IsRequired().HasMaxLength(40);
                        entity.Property(activity => activity.Details).IsRequired().HasMaxLength(250);
                        entity.HasIndex(activity => activity.OccurredAtUtc);
                        entity.HasIndex(activity => activity.ActorUserId);
                        entity.HasIndex(activity => activity.TargetUserId);
                    });

                    modelBuilder.Entity<Subject>(entity =>
                    {
                        entity.ToTable("Classes");
                        entity.HasKey(subject => subject.Id);
                        entity.Property(subject => subject.Code).IsRequired().HasMaxLength(20);
                        entity.Property(subject => subject.JoinCode).IsRequired().HasMaxLength(8);
                        entity.Property(subject => subject.Name).IsRequired().HasMaxLength(120);
                        entity.Property(subject => subject.Section).IsRequired().HasMaxLength(40);
                        entity.Property(subject => subject.Department).IsRequired().HasMaxLength(100).HasDefaultValue("");
                        entity.Property(subject => subject.IsMinor).IsRequired().HasDefaultValue(false);
                        entity.Property(subject => subject.Schedule).IsRequired().HasMaxLength(120);
                        entity.Property(subject => subject.Room).IsRequired().HasMaxLength(50);
                        entity.Property(subject => subject.Status).IsRequired().HasMaxLength(20);
                        entity.Property(subject => subject.ReviewNote).HasMaxLength(500);
                        entity.HasIndex(subject => subject.Status);
                        entity.HasIndex(subject => subject.JoinCode).IsUnique();
                        entity.HasOne(subject => subject.Faculty)
                            .WithMany()
                            .HasForeignKey(subject => subject.FacultyId)
                            .OnDelete(DeleteBehavior.Restrict);
                        entity.HasOne(subject => subject.ReviewedBy)
                            .WithMany()
                            .HasForeignKey(subject => subject.ReviewedById)
                            .OnDelete(DeleteBehavior.Restrict);
                    });

                    modelBuilder.Entity<SubjectEnrollment>(entity =>
                    {
                        entity.ToTable("ClassEnrollments");
                        entity.HasKey(enrollment => enrollment.Id);
                        entity.Property(enrollment => enrollment.SubjectId).HasColumnName("ClassId");
                        entity.HasIndex(enrollment => new { enrollment.SubjectId, enrollment.StudentId }).IsUnique();
                        entity.HasOne(enrollment => enrollment.Subject)
                            .WithMany(subject => subject.Enrollments)
                            .HasForeignKey(enrollment => enrollment.SubjectId)
                            .OnDelete(DeleteBehavior.Cascade);
                        entity.HasOne(enrollment => enrollment.Student)
                            .WithMany()
                            .HasForeignKey(enrollment => enrollment.StudentId)
                            .OnDelete(DeleteBehavior.Restrict);
                    });

                    modelBuilder.Entity<SubjectJoinRequest>(entity =>
                    {
                        entity.ToTable("ClassJoinRequests");
                        entity.HasKey(request => request.Id);
                        entity.Property(request => request.SubjectId).HasColumnName("ClassId");
                        entity.Property(request => request.Status).IsRequired().HasMaxLength(20).HasDefaultValue("Pending");
                        entity.HasIndex(request => new { request.SubjectId, request.StudentId }).IsUnique();
                        entity.HasOne(request => request.Subject)
                            .WithMany()
                            .HasForeignKey(request => request.SubjectId)
                            .OnDelete(DeleteBehavior.Cascade);
                        entity.HasOne(request => request.Student)
                            .WithMany()
                            .HasForeignKey(request => request.StudentId)
                            .OnDelete(DeleteBehavior.Restrict);
                        entity.HasOne(request => request.ReviewedByFaculty)
                            .WithMany()
                            .HasForeignKey(request => request.ReviewedByFacultyId)
                            .OnDelete(DeleteBehavior.Restrict);
                    });

                    modelBuilder.Entity<Announcement>(entity =>
                    {
                        entity.HasKey(announcement => announcement.Id);
                        entity.Property(announcement => announcement.SubjectId).HasColumnName("ClassId");
                        entity.Property(announcement => announcement.Title).IsRequired().HasMaxLength(150);
                        entity.Property(announcement => announcement.Content).IsRequired().HasMaxLength(3000);
                        entity.Property(announcement => announcement.Tag).IsRequired().HasMaxLength(20);
                        entity.HasIndex(announcement => new { announcement.FacultyId, announcement.CreatedAt });
                        entity.HasIndex(announcement => new { announcement.SubjectId, announcement.CreatedAt });
                        entity.HasOne(announcement => announcement.Faculty)
                            .WithMany()
                            .HasForeignKey(announcement => announcement.FacultyId)
                            .OnDelete(DeleteBehavior.Restrict);
                        entity.HasOne(announcement => announcement.Subject)
                            .WithMany()
                            .HasForeignKey(announcement => announcement.SubjectId)
                            .OnDelete(DeleteBehavior.Cascade);
                    });

                    modelBuilder.Entity<GradeRecord>(entity =>
                    {
                        entity.HasKey(grade => grade.Id);
                        entity.Property(grade => grade.SubjectId).HasColumnName("ClassId");
                        entity.Property(grade => grade.AssessmentName).IsRequired().HasMaxLength(150);
                        entity.Property(grade => grade.Semester).IsRequired().HasMaxLength(10);
                        entity.Property(grade => grade.Score).HasPrecision(9, 2);
                        entity.Property(grade => grade.MaxScore).HasPrecision(9, 2);
                        entity.HasIndex(grade => new { grade.SubjectId, grade.Semester, grade.AssessmentName, grade.StudentId }).IsUnique();
                        entity.HasIndex(grade => new { grade.StudentId, grade.Semester, grade.IsPublished });
                        entity.HasOne(grade => grade.Subject)
                            .WithMany()
                            .HasForeignKey(grade => grade.SubjectId)
                            .OnDelete(DeleteBehavior.Cascade);
                        entity.HasOne(grade => grade.Student)
                            .WithMany()
                            .HasForeignKey(grade => grade.StudentId)
                            .OnDelete(DeleteBehavior.Restrict);
                        entity.HasOne(grade => grade.CourseAssignment)
                            .WithMany()
                            .HasForeignKey(grade => grade.CourseAssignmentId)
                            .OnDelete(DeleteBehavior.NoAction);
                    });

                    modelBuilder.Entity<SubjectGrade>(entity =>
                    {
                        entity.ToTable("ClassGrades");
                        entity.HasKey(grade => grade.Id);
                        entity.Property(grade => grade.SubjectId).HasColumnName("ClassId");
                        entity.Property(grade => grade.Semester).IsRequired().HasMaxLength(10);
                        entity.Property(grade => grade.GradePeriod).IsRequired().HasMaxLength(10).HasDefaultValue("Midterm");
                        entity.Property(grade => grade.CollegeGrade).HasPrecision(4, 2);
                        entity.HasIndex(grade => new { grade.SubjectId, grade.StudentId, grade.Semester, grade.GradePeriod }).IsUnique();
                        entity.HasOne(grade => grade.Subject)
                            .WithMany()
                            .HasForeignKey(grade => grade.SubjectId)
                            .OnDelete(DeleteBehavior.Cascade);
                        entity.HasOne(grade => grade.Student)
                            .WithMany()
                            .HasForeignKey(grade => grade.StudentId)
                            .OnDelete(DeleteBehavior.Restrict);
                        entity.HasOne(grade => grade.SubmittedByFaculty)
                            .WithMany()
                            .HasForeignKey(grade => grade.SubmittedByFacultyId)
                            .OnDelete(DeleteBehavior.Restrict);
                    });

                    modelBuilder.Entity<LearningMaterial>(entity =>
                    {
                        entity.HasKey(material => material.Id);
                        entity.Property(material => material.SubjectId).HasColumnName("ClassId");
                        entity.Property(material => material.Title).IsRequired().HasMaxLength(120);
                        entity.Property(material => material.Kind).IsRequired().HasMaxLength(20);
                        entity.Property(material => material.FileName).IsRequired().HasMaxLength(255);
                        entity.Property(material => material.ContentType).IsRequired().HasMaxLength(100);
                        entity.Property(material => material.FileContent).IsRequired().HasColumnType("varbinary(max)");
                        entity.HasIndex(material => new { material.SubjectId, material.UploadedAt });
                        entity.HasIndex(material => new { material.UploadedByFacultyId, material.UploadedAt });
                        entity.HasOne(material => material.Subject)
                            .WithMany()
                            .HasForeignKey(material => material.SubjectId)
                            .OnDelete(DeleteBehavior.Cascade);
                        entity.HasOne(material => material.UploadedByFaculty)
                            .WithMany()
                            .HasForeignKey(material => material.UploadedByFacultyId)
                            .OnDelete(DeleteBehavior.Restrict);
                    });

                    modelBuilder.Entity<ExamSchedule>(entity =>
                    {
                        entity.HasKey(exam => exam.Id);
                        entity.Property(exam => exam.SubjectId).HasColumnName("ClassId");
                        entity.Property(exam => exam.Title).IsRequired().HasMaxLength(150);
                        entity.Property(exam => exam.Room).IsRequired().HasMaxLength(50);
                        entity.Property(exam => exam.Details).IsRequired().HasMaxLength(3000);
                        entity.Property(exam => exam.DurationMinutes).HasDefaultValue(120);
                        entity.HasIndex(exam => new { exam.SubjectId, exam.StartsAt });
                        entity.HasOne(exam => exam.Subject)
                            .WithMany()
                            .HasForeignKey(exam => exam.SubjectId)
                            .OnDelete(DeleteBehavior.Cascade);
                        entity.HasOne(exam => exam.CreatedByFaculty)
                            .WithMany()
                            .HasForeignKey(exam => exam.CreatedByFacultyId)
                            .OnDelete(DeleteBehavior.Restrict);
                    });

                    modelBuilder.Entity<CourseAssignment>(entity =>
                    {
                        entity.HasKey(assignment => assignment.Id);
                        entity.Property(assignment => assignment.SubjectId).HasColumnName("ClassId");
                        entity.Property(assignment => assignment.Title).IsRequired().HasMaxLength(150);
                        entity.Property(assignment => assignment.Instructions).IsRequired().HasMaxLength(3000);
                        entity.Property(assignment => assignment.Semester).IsRequired().HasMaxLength(10);
                        entity.Property(assignment => assignment.MaxScore).HasPrecision(9, 2);
                        entity.Property(assignment => assignment.OriginalDueAt).IsRequired();
                        entity.Property(assignment => assignment.AttachmentFileName).HasMaxLength(255);
                        entity.Property(assignment => assignment.AttachmentContentType).HasMaxLength(100);
                        entity.Property(assignment => assignment.AttachmentContent).HasColumnType("varbinary(max)");
                        entity.HasIndex(assignment => new { assignment.SubjectId, assignment.DueAt });
                        entity.HasOne(assignment => assignment.Subject)
                            .WithMany()
                            .HasForeignKey(assignment => assignment.SubjectId)
                            .OnDelete(DeleteBehavior.Cascade);
                        entity.HasOne(assignment => assignment.CreatedByFaculty)
                            .WithMany()
                            .HasForeignKey(assignment => assignment.CreatedByFacultyId)
                            .OnDelete(DeleteBehavior.Restrict);
                    });

                    modelBuilder.Entity<CourseAssignmentSubmission>(entity =>
                    {
                        entity.HasKey(submission => submission.Id);
                        entity.Property(submission => submission.FileName).IsRequired().HasMaxLength(255);
                        entity.Property(submission => submission.ContentType).IsRequired().HasMaxLength(100);
                        entity.Property(submission => submission.FileContent).IsRequired().HasColumnType("varbinary(max)");
                        entity.Property(submission => submission.Score).HasPrecision(9, 2);
                        entity.Property(submission => submission.IsScorePublished).HasDefaultValue(false);
                        entity.HasIndex(submission => new { submission.AssignmentId, submission.StudentId }).IsUnique();
                        entity.HasIndex(submission => new { submission.StudentId, submission.UploadedAt });
                        entity.HasOne(submission => submission.Assignment)
                            .WithMany(assignment => assignment.Submissions)
                            .HasForeignKey(submission => submission.AssignmentId)
                            .OnDelete(DeleteBehavior.Cascade);
                        entity.HasOne(submission => submission.Student)
                            .WithMany()
                            .HasForeignKey(submission => submission.StudentId)
                            .OnDelete(DeleteBehavior.Restrict);
                    });

                    modelBuilder.Entity<ChatConversation>(entity =>
                    {
                        entity.ToTable(table => table.HasCheckConstraint(
                            "CK_ChatConversations_ConversationShape",
                            "([Type] = N'Direct' AND [ClassId] IS NULL AND [DirectUser1Id] IS NOT NULL AND [DirectUser2Id] IS NOT NULL AND [DirectUser1Id] < [DirectUser2Id]) OR ([Type] = N'Group' AND [ClassId] IS NOT NULL AND [DirectUser1Id] IS NULL AND [DirectUser2Id] IS NULL)"));
                        entity.HasKey(conversation => conversation.Id);
                        entity.Property(conversation => conversation.SubjectId).HasColumnName("ClassId");
                        entity.Property(conversation => conversation.Type).IsRequired().HasMaxLength(10);
                        entity.HasIndex(conversation => new { conversation.DirectUser1Id, conversation.DirectUser2Id })
                            .IsUnique()
                            .HasFilter("[DirectUser1Id] IS NOT NULL AND [DirectUser2Id] IS NOT NULL");
                        entity.HasIndex(conversation => conversation.SubjectId)
                            .IsUnique()
                            .HasFilter("[SubjectId] IS NOT NULL");
                        entity.HasOne(conversation => conversation.Subject)
                            .WithMany()
                            .HasForeignKey(conversation => conversation.SubjectId)
                            .OnDelete(DeleteBehavior.Cascade);
                        entity.HasOne(conversation => conversation.DirectUser1)
                            .WithMany()
                            .HasForeignKey(conversation => conversation.DirectUser1Id)
                            .OnDelete(DeleteBehavior.Restrict);
                        entity.HasOne(conversation => conversation.DirectUser2)
                            .WithMany()
                            .HasForeignKey(conversation => conversation.DirectUser2Id)
                            .OnDelete(DeleteBehavior.Restrict);
                    });

                    modelBuilder.Entity<ChatConversationMember>(entity =>
                    {
                        entity.HasKey(member => member.Id);
                        entity.HasIndex(member => new { member.ConversationId, member.UserId }).IsUnique();
                        entity.HasIndex(member => member.UserId);
                        entity.HasOne(member => member.Conversation)
                            .WithMany(conversation => conversation.Members)
                            .HasForeignKey(member => member.ConversationId)
                            .OnDelete(DeleteBehavior.Cascade);
                        entity.HasOne(member => member.User)
                            .WithMany()
                            .HasForeignKey(member => member.UserId)
                            .OnDelete(DeleteBehavior.Restrict);
                    });

                    modelBuilder.Entity<ChatMessage>(entity =>
                    {
                        entity.HasKey(message => message.Id);
                        entity.Property(message => message.Text).HasMaxLength(4000);
                        entity.HasIndex(message => new { message.ConversationId, message.Id });
                        entity.HasOne(message => message.Conversation)
                            .WithMany(conversation => conversation.Messages)
                            .HasForeignKey(message => message.ConversationId)
                            .OnDelete(DeleteBehavior.Cascade);
                        entity.HasOne(message => message.Sender)
                            .WithMany()
                            .HasForeignKey(message => message.SenderId)
                            .OnDelete(DeleteBehavior.Restrict);
                    });

                    modelBuilder.Entity<ChatAttachment>(entity =>
                    {
                        entity.HasKey(attachment => attachment.Id);
                        entity.Property(attachment => attachment.FileName).IsRequired().HasMaxLength(255);
                        entity.Property(attachment => attachment.ContentType).IsRequired().HasMaxLength(100);
                        entity.Property(attachment => attachment.FileContent).IsRequired().HasColumnType("varbinary(max)");
                        entity.HasIndex(attachment => attachment.MessageId);
                        entity.HasOne(attachment => attachment.Message)
                            .WithMany(message => message.Attachments)
                            .HasForeignKey(attachment => attachment.MessageId)
                            .OnDelete(DeleteBehavior.Cascade);
                    });

                    modelBuilder.Entity<NotificationReadState>(entity =>
                    {
                        entity.HasKey(state => new { state.UserId, state.NotificationId });
                        entity.Property(state => state.NotificationId).IsRequired().HasMaxLength(256);
                        entity.Property(state => state.ReadAt).IsRequired();
                        entity.HasOne<User>()
                            .WithMany()
                            .HasForeignKey(state => state.UserId)
                            .OnDelete(DeleteBehavior.Cascade);
                    });

                    modelBuilder.Entity<EmailVerificationCode>(entity =>
                    {
                        entity.HasKey(item => item.Email);
                        entity.Property(item => item.Email).IsRequired().HasMaxLength(256);
                        entity.Property(item => item.CodeHash).IsRequired().HasMaxLength(100);
                        entity.Property(item => item.SentAt).IsRequired();
                        entity.Property(item => item.ExpiresAt).IsRequired();
                        entity.Property(item => item.FailedAttempts).IsRequired();
                    });

                    modelBuilder.Entity<GmailOAuthCredential>(entity =>
                    {
                        entity.HasKey(credential => credential.Id);
                        entity.Property(credential => credential.ProtectedRefreshToken).IsRequired().HasMaxLength(4096);
                        entity.Property(credential => credential.ConnectedAt).IsRequired();
                    });
                }
            }
        }
