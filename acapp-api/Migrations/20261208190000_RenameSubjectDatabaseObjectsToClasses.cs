using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace acapp_api.Migrations
{
    /// <inheritdoc />
    public partial class RenameSubjectDatabaseObjectsToClasses : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Announcements_Classes_SubjectId",
                table: "Announcements");

            migrationBuilder.DropForeignKey(
                name: "FK_ChatConversations_Classes_SubjectId",
                table: "ChatConversations");

            migrationBuilder.DropForeignKey(
                name: "FK_CourseAssignments_Classes_SubjectId",
                table: "CourseAssignments");

            migrationBuilder.DropForeignKey(
                name: "FK_ExamSchedules_Classes_SubjectId",
                table: "ExamSchedules");

            migrationBuilder.DropForeignKey(
                name: "FK_GradeRecords_Classes_SubjectId",
                table: "GradeRecords");

            migrationBuilder.DropForeignKey(
                name: "FK_LearningMaterials_Classes_SubjectId",
                table: "LearningMaterials");

            migrationBuilder.DropForeignKey(
                name: "FK_SubjectEnrollments_Classes_SubjectId",
                table: "SubjectEnrollments");

            migrationBuilder.DropForeignKey(
                name: "FK_SubjectEnrollments_Users_StudentId",
                table: "SubjectEnrollments");

            migrationBuilder.DropForeignKey(
                name: "FK_SubjectGrades_Classes_SubjectId",
                table: "SubjectGrades");

            migrationBuilder.DropForeignKey(
                name: "FK_SubjectGrades_Users_StudentId",
                table: "SubjectGrades");

            migrationBuilder.DropForeignKey(
                name: "FK_SubjectGrades_Users_SubmittedByFacultyId",
                table: "SubjectGrades");

            migrationBuilder.DropForeignKey(
                name: "FK_SubjectJoinRequests_Classes_SubjectId",
                table: "SubjectJoinRequests");

            migrationBuilder.DropForeignKey(
                name: "FK_SubjectJoinRequests_Users_ReviewedByFacultyId",
                table: "SubjectJoinRequests");

            migrationBuilder.DropForeignKey(
                name: "FK_SubjectJoinRequests_Users_StudentId",
                table: "SubjectJoinRequests");

            migrationBuilder.DropCheckConstraint(
                name: "CK_ChatConversations_ConversationShape",
                table: "ChatConversations");

            migrationBuilder.DropPrimaryKey(
                name: "PK_SubjectJoinRequests",
                table: "SubjectJoinRequests");

            migrationBuilder.DropPrimaryKey(
                name: "PK_SubjectGrades",
                table: "SubjectGrades");

            migrationBuilder.DropPrimaryKey(
                name: "PK_SubjectEnrollments",
                table: "SubjectEnrollments");

            migrationBuilder.RenameTable(
                name: "SubjectJoinRequests",
                newName: "ClassJoinRequests");

            migrationBuilder.RenameTable(
                name: "SubjectGrades",
                newName: "ClassGrades");

            migrationBuilder.RenameTable(
                name: "SubjectEnrollments",
                newName: "ClassEnrollments");

            migrationBuilder.DropIndex(
                name: "IX_LearningMaterials_SubjectId_UploadedAt",
                table: "LearningMaterials");

            migrationBuilder.DropIndex(
                name: "IX_GradeRecords_SubjectId_Semester_AssessmentName_StudentId",
                table: "GradeRecords");

            migrationBuilder.DropIndex(
                name: "IX_ExamSchedules_SubjectId_StartsAt",
                table: "ExamSchedules");

            migrationBuilder.DropIndex(
                name: "IX_CourseAssignments_SubjectId_DueAt",
                table: "CourseAssignments");

            migrationBuilder.DropIndex(
                name: "IX_ChatConversations_SubjectId",
                table: "ChatConversations");

            migrationBuilder.DropIndex(
                name: "IX_Announcements_SubjectId_CreatedAt",
                table: "Announcements");

            migrationBuilder.DropIndex(
                name: "IX_SubjectJoinRequests_SubjectId_StudentId",
                table: "ClassJoinRequests");

            migrationBuilder.RenameIndex(
                name: "IX_SubjectJoinRequests_StudentId",
                table: "ClassJoinRequests",
                newName: "IX_ClassJoinRequests_StudentId");

            migrationBuilder.RenameIndex(
                name: "IX_SubjectJoinRequests_ReviewedByFacultyId",
                table: "ClassJoinRequests",
                newName: "IX_ClassJoinRequests_ReviewedByFacultyId");

            migrationBuilder.RenameIndex(
                name: "IX_SubjectGrades_SubmittedByFacultyId",
                table: "ClassGrades",
                newName: "IX_ClassGrades_SubmittedByFacultyId");

            migrationBuilder.DropIndex(
                name: "IX_SubjectGrades_SubjectId_StudentId_Semester_GradePeriod",
                table: "ClassGrades");

            migrationBuilder.RenameIndex(
                name: "IX_SubjectGrades_StudentId",
                table: "ClassGrades",
                newName: "IX_ClassGrades_StudentId");

            migrationBuilder.DropIndex(
                name: "IX_SubjectEnrollments_SubjectId_StudentId",
                table: "ClassEnrollments");

            migrationBuilder.RenameIndex(
                name: "IX_SubjectEnrollments_StudentId",
                table: "ClassEnrollments",
                newName: "IX_ClassEnrollments_StudentId");

            migrationBuilder.RenameColumn(
                name: "SubjectId",
                table: "LearningMaterials",
                newName: "ClassId");

            migrationBuilder.RenameColumn(
                name: "SubjectId",
                table: "GradeRecords",
                newName: "ClassId");

            migrationBuilder.RenameColumn(
                name: "SubjectId",
                table: "ExamSchedules",
                newName: "ClassId");

            migrationBuilder.RenameColumn(
                name: "SubjectId",
                table: "CourseAssignments",
                newName: "ClassId");

            migrationBuilder.RenameColumn(
                name: "SubjectId",
                table: "ChatConversations",
                newName: "ClassId");

            migrationBuilder.RenameColumn(
                name: "SubjectId",
                table: "Announcements",
                newName: "ClassId");

            migrationBuilder.RenameColumn(
                name: "SubjectId",
                table: "ClassJoinRequests",
                newName: "ClassId");

            migrationBuilder.RenameColumn(
                name: "SubjectId",
                table: "ClassGrades",
                newName: "ClassId");

            migrationBuilder.RenameColumn(
                name: "SubjectId",
                table: "ClassEnrollments",
                newName: "ClassId");

            migrationBuilder.CreateIndex(
                name: "IX_LearningMaterials_ClassId_UploadedAt",
                table: "LearningMaterials",
                columns: new[] { "ClassId", "UploadedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_GradeRecords_ClassId_Semester_AssessmentName_StudentId",
                table: "GradeRecords",
                columns: new[] { "ClassId", "Semester", "AssessmentName", "StudentId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ExamSchedules_ClassId_StartsAt",
                table: "ExamSchedules",
                columns: new[] { "ClassId", "StartsAt" });

            migrationBuilder.CreateIndex(
                name: "IX_CourseAssignments_ClassId_DueAt",
                table: "CourseAssignments",
                columns: new[] { "ClassId", "DueAt" });

            migrationBuilder.CreateIndex(
                name: "IX_ChatConversations_ClassId",
                table: "ChatConversations",
                column: "ClassId",
                unique: true,
                filter: "[ClassId] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Announcements_ClassId_CreatedAt",
                table: "Announcements",
                columns: new[] { "ClassId", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_ClassJoinRequests_ClassId_StudentId",
                table: "ClassJoinRequests",
                columns: new[] { "ClassId", "StudentId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ClassGrades_ClassId_StudentId_Semester_GradePeriod",
                table: "ClassGrades",
                columns: new[] { "ClassId", "StudentId", "Semester", "GradePeriod" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ClassEnrollments_ClassId_StudentId",
                table: "ClassEnrollments",
                columns: new[] { "ClassId", "StudentId" },
                unique: true);

            migrationBuilder.AddPrimaryKey(
                name: "PK_ClassJoinRequests",
                table: "ClassJoinRequests",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_ClassGrades",
                table: "ClassGrades",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_ClassEnrollments",
                table: "ClassEnrollments",
                column: "Id");

            migrationBuilder.AddCheckConstraint(
                name: "CK_ChatConversations_ConversationShape",
                table: "ChatConversations",
                sql: "([Type] = N'Direct' AND [ClassId] IS NULL AND [DirectUser1Id] IS NOT NULL AND [DirectUser2Id] IS NOT NULL AND [DirectUser1Id] < [DirectUser2Id]) OR ([Type] = N'Group' AND [ClassId] IS NOT NULL AND [DirectUser1Id] IS NULL AND [DirectUser2Id] IS NULL)");

            migrationBuilder.AddForeignKey(
                name: "FK_Announcements_Classes_ClassId",
                table: "Announcements",
                column: "ClassId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ChatConversations_Classes_ClassId",
                table: "ChatConversations",
                column: "ClassId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ClassEnrollments_Classes_ClassId",
                table: "ClassEnrollments",
                column: "ClassId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ClassEnrollments_Users_StudentId",
                table: "ClassEnrollments",
                column: "StudentId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ClassGrades_Classes_ClassId",
                table: "ClassGrades",
                column: "ClassId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ClassGrades_Users_StudentId",
                table: "ClassGrades",
                column: "StudentId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ClassGrades_Users_SubmittedByFacultyId",
                table: "ClassGrades",
                column: "SubmittedByFacultyId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ClassJoinRequests_Classes_ClassId",
                table: "ClassJoinRequests",
                column: "ClassId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ClassJoinRequests_Users_ReviewedByFacultyId",
                table: "ClassJoinRequests",
                column: "ReviewedByFacultyId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ClassJoinRequests_Users_StudentId",
                table: "ClassJoinRequests",
                column: "StudentId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CourseAssignments_Classes_ClassId",
                table: "CourseAssignments",
                column: "ClassId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ExamSchedules_Classes_ClassId",
                table: "ExamSchedules",
                column: "ClassId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_GradeRecords_Classes_ClassId",
                table: "GradeRecords",
                column: "ClassId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_LearningMaterials_Classes_ClassId",
                table: "LearningMaterials",
                column: "ClassId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Announcements_Classes_ClassId",
                table: "Announcements");

            migrationBuilder.DropForeignKey(
                name: "FK_ChatConversations_Classes_ClassId",
                table: "ChatConversations");

            migrationBuilder.DropForeignKey(
                name: "FK_ClassEnrollments_Classes_ClassId",
                table: "ClassEnrollments");

            migrationBuilder.DropForeignKey(
                name: "FK_ClassEnrollments_Users_StudentId",
                table: "ClassEnrollments");

            migrationBuilder.DropForeignKey(
                name: "FK_ClassGrades_Classes_ClassId",
                table: "ClassGrades");

            migrationBuilder.DropForeignKey(
                name: "FK_ClassGrades_Users_StudentId",
                table: "ClassGrades");

            migrationBuilder.DropForeignKey(
                name: "FK_ClassGrades_Users_SubmittedByFacultyId",
                table: "ClassGrades");

            migrationBuilder.DropForeignKey(
                name: "FK_ClassJoinRequests_Classes_ClassId",
                table: "ClassJoinRequests");

            migrationBuilder.DropForeignKey(
                name: "FK_ClassJoinRequests_Users_ReviewedByFacultyId",
                table: "ClassJoinRequests");

            migrationBuilder.DropForeignKey(
                name: "FK_ClassJoinRequests_Users_StudentId",
                table: "ClassJoinRequests");

            migrationBuilder.DropForeignKey(
                name: "FK_CourseAssignments_Classes_ClassId",
                table: "CourseAssignments");

            migrationBuilder.DropForeignKey(
                name: "FK_ExamSchedules_Classes_ClassId",
                table: "ExamSchedules");

            migrationBuilder.DropForeignKey(
                name: "FK_GradeRecords_Classes_ClassId",
                table: "GradeRecords");

            migrationBuilder.DropForeignKey(
                name: "FK_LearningMaterials_Classes_ClassId",
                table: "LearningMaterials");

            migrationBuilder.DropCheckConstraint(
                name: "CK_ChatConversations_ConversationShape",
                table: "ChatConversations");

            migrationBuilder.DropPrimaryKey(
                name: "PK_ClassJoinRequests",
                table: "ClassJoinRequests");

            migrationBuilder.DropPrimaryKey(
                name: "PK_ClassGrades",
                table: "ClassGrades");

            migrationBuilder.DropPrimaryKey(
                name: "PK_ClassEnrollments",
                table: "ClassEnrollments");

            migrationBuilder.RenameTable(
                name: "ClassJoinRequests",
                newName: "SubjectJoinRequests");

            migrationBuilder.RenameTable(
                name: "ClassGrades",
                newName: "SubjectGrades");

            migrationBuilder.RenameTable(
                name: "ClassEnrollments",
                newName: "SubjectEnrollments");

            migrationBuilder.DropIndex(
                name: "IX_LearningMaterials_ClassId_UploadedAt",
                table: "LearningMaterials");

            migrationBuilder.DropIndex(
                name: "IX_GradeRecords_ClassId_Semester_AssessmentName_StudentId",
                table: "GradeRecords");

            migrationBuilder.DropIndex(
                name: "IX_ExamSchedules_ClassId_StartsAt",
                table: "ExamSchedules");

            migrationBuilder.DropIndex(
                name: "IX_CourseAssignments_ClassId_DueAt",
                table: "CourseAssignments");

            migrationBuilder.DropIndex(
                name: "IX_ChatConversations_ClassId",
                table: "ChatConversations");

            migrationBuilder.DropIndex(
                name: "IX_Announcements_ClassId_CreatedAt",
                table: "Announcements");

            migrationBuilder.DropIndex(
                name: "IX_ClassJoinRequests_ClassId_StudentId",
                table: "SubjectJoinRequests");

            migrationBuilder.DropIndex(
                name: "IX_ClassGrades_ClassId_StudentId_Semester_GradePeriod",
                table: "SubjectGrades");

            migrationBuilder.DropIndex(
                name: "IX_ClassEnrollments_ClassId_StudentId",
                table: "SubjectEnrollments");

            migrationBuilder.RenameColumn(
                name: "ClassId",
                table: "LearningMaterials",
                newName: "SubjectId");

            migrationBuilder.RenameColumn(
                name: "ClassId",
                table: "GradeRecords",
                newName: "SubjectId");

            migrationBuilder.RenameColumn(
                name: "ClassId",
                table: "ExamSchedules",
                newName: "SubjectId");

            migrationBuilder.RenameColumn(
                name: "ClassId",
                table: "CourseAssignments",
                newName: "SubjectId");

            migrationBuilder.RenameColumn(
                name: "ClassId",
                table: "ChatConversations",
                newName: "SubjectId");

            migrationBuilder.RenameColumn(
                name: "ClassId",
                table: "Announcements",
                newName: "SubjectId");

            migrationBuilder.RenameColumn(
                name: "ClassId",
                table: "SubjectJoinRequests",
                newName: "SubjectId");

            migrationBuilder.RenameIndex(
                name: "IX_ClassJoinRequests_StudentId",
                table: "SubjectJoinRequests",
                newName: "IX_SubjectJoinRequests_StudentId");

            migrationBuilder.RenameIndex(
                name: "IX_ClassJoinRequests_ReviewedByFacultyId",
                table: "SubjectJoinRequests",
                newName: "IX_SubjectJoinRequests_ReviewedByFacultyId");

            migrationBuilder.RenameColumn(
                name: "ClassId",
                table: "SubjectGrades",
                newName: "SubjectId");

            migrationBuilder.RenameIndex(
                name: "IX_ClassGrades_SubmittedByFacultyId",
                table: "SubjectGrades",
                newName: "IX_SubjectGrades_SubmittedByFacultyId");

            migrationBuilder.RenameIndex(
                name: "IX_ClassGrades_StudentId",
                table: "SubjectGrades",
                newName: "IX_SubjectGrades_StudentId");

            migrationBuilder.RenameColumn(
                name: "ClassId",
                table: "SubjectEnrollments",
                newName: "SubjectId");

            migrationBuilder.CreateIndex(
                name: "IX_LearningMaterials_SubjectId_UploadedAt",
                table: "LearningMaterials",
                columns: new[] { "SubjectId", "UploadedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_GradeRecords_SubjectId_Semester_AssessmentName_StudentId",
                table: "GradeRecords",
                columns: new[] { "SubjectId", "Semester", "AssessmentName", "StudentId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ExamSchedules_SubjectId_StartsAt",
                table: "ExamSchedules",
                columns: new[] { "SubjectId", "StartsAt" });

            migrationBuilder.CreateIndex(
                name: "IX_CourseAssignments_SubjectId_DueAt",
                table: "CourseAssignments",
                columns: new[] { "SubjectId", "DueAt" });

            migrationBuilder.CreateIndex(
                name: "IX_ChatConversations_SubjectId",
                table: "ChatConversations",
                column: "SubjectId",
                unique: true,
                filter: "[SubjectId] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Announcements_SubjectId_CreatedAt",
                table: "Announcements",
                columns: new[] { "SubjectId", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_SubjectJoinRequests_SubjectId_StudentId",
                table: "SubjectJoinRequests",
                columns: new[] { "SubjectId", "StudentId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_SubjectGrades_SubjectId_StudentId_Semester_GradePeriod",
                table: "SubjectGrades",
                columns: new[] { "SubjectId", "StudentId", "Semester", "GradePeriod" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_SubjectEnrollments_SubjectId_StudentId",
                table: "SubjectEnrollments",
                columns: new[] { "SubjectId", "StudentId" },
                unique: true);

            migrationBuilder.RenameIndex(
                name: "IX_ClassEnrollments_StudentId",
                table: "SubjectEnrollments",
                newName: "IX_SubjectEnrollments_StudentId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_SubjectJoinRequests",
                table: "SubjectJoinRequests",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_SubjectGrades",
                table: "SubjectGrades",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_SubjectEnrollments",
                table: "SubjectEnrollments",
                column: "Id");

            migrationBuilder.AddCheckConstraint(
                name: "CK_ChatConversations_ConversationShape",
                table: "ChatConversations",
                sql: "([Type] = N'Direct' AND [SubjectId] IS NULL AND [DirectUser1Id] IS NOT NULL AND [DirectUser2Id] IS NOT NULL AND [DirectUser1Id] < [DirectUser2Id]) OR ([Type] = N'Group' AND [SubjectId] IS NOT NULL AND [DirectUser1Id] IS NULL AND [DirectUser2Id] IS NULL)");

            migrationBuilder.AddForeignKey(
                name: "FK_Announcements_Classes_SubjectId",
                table: "Announcements",
                column: "SubjectId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ChatConversations_Classes_SubjectId",
                table: "ChatConversations",
                column: "SubjectId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CourseAssignments_Classes_SubjectId",
                table: "CourseAssignments",
                column: "SubjectId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ExamSchedules_Classes_SubjectId",
                table: "ExamSchedules",
                column: "SubjectId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_GradeRecords_Classes_SubjectId",
                table: "GradeRecords",
                column: "SubjectId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_LearningMaterials_Classes_SubjectId",
                table: "LearningMaterials",
                column: "SubjectId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SubjectEnrollments_Classes_SubjectId",
                table: "SubjectEnrollments",
                column: "SubjectId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SubjectEnrollments_Users_StudentId",
                table: "SubjectEnrollments",
                column: "StudentId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_SubjectGrades_Classes_SubjectId",
                table: "SubjectGrades",
                column: "SubjectId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SubjectGrades_Users_StudentId",
                table: "SubjectGrades",
                column: "StudentId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_SubjectGrades_Users_SubmittedByFacultyId",
                table: "SubjectGrades",
                column: "SubmittedByFacultyId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_SubjectJoinRequests_Classes_SubjectId",
                table: "SubjectJoinRequests",
                column: "SubjectId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SubjectJoinRequests_Users_ReviewedByFacultyId",
                table: "SubjectJoinRequests",
                column: "ReviewedByFacultyId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_SubjectJoinRequests_Users_StudentId",
                table: "SubjectJoinRequests",
                column: "StudentId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
