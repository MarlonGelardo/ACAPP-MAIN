using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace acapp_api.Migrations
{
    /// <inheritdoc />
    public partial class RenameSubjectsTableToClasses : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Announcements_Subjects_SubjectId",
                table: "Announcements");

            migrationBuilder.DropForeignKey(
                name: "FK_ChatConversations_Subjects_SubjectId",
                table: "ChatConversations");

            migrationBuilder.DropForeignKey(
                name: "FK_CourseAssignments_Subjects_SubjectId",
                table: "CourseAssignments");

            migrationBuilder.DropForeignKey(
                name: "FK_ExamSchedules_Subjects_SubjectId",
                table: "ExamSchedules");

            migrationBuilder.DropForeignKey(
                name: "FK_GradeRecords_CourseAssignments_CourseAssignmentId",
                table: "GradeRecords");

            migrationBuilder.DropForeignKey(
                name: "FK_GradeRecords_Subjects_SubjectId",
                table: "GradeRecords");

            migrationBuilder.DropForeignKey(
                name: "FK_LearningMaterials_Subjects_SubjectId",
                table: "LearningMaterials");

            migrationBuilder.DropForeignKey(
                name: "FK_SubjectEnrollments_Subjects_SubjectId",
                table: "SubjectEnrollments");

            migrationBuilder.DropForeignKey(
                name: "FK_SubjectGrades_Subjects_SubjectId",
                table: "SubjectGrades");

            migrationBuilder.DropForeignKey(
                name: "FK_SubjectJoinRequests_Subjects_SubjectId",
                table: "SubjectJoinRequests");

            migrationBuilder.DropForeignKey(
                name: "FK_Subjects_Users_FacultyId",
                table: "Subjects");

            migrationBuilder.DropForeignKey(
                name: "FK_Subjects_Users_ReviewedById",
                table: "Subjects");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Subjects",
                table: "Subjects");

            migrationBuilder.RenameTable(
                name: "Subjects",
                newName: "Classes");

            migrationBuilder.RenameIndex(
                name: "IX_Subjects_Status",
                table: "Classes",
                newName: "IX_Classes_Status");

            migrationBuilder.RenameIndex(
                name: "IX_Subjects_ReviewedById",
                table: "Classes",
                newName: "IX_Classes_ReviewedById");

            migrationBuilder.RenameIndex(
                name: "IX_Subjects_JoinCode",
                table: "Classes",
                newName: "IX_Classes_JoinCode");

            migrationBuilder.RenameIndex(
                name: "IX_Subjects_FacultyId",
                table: "Classes",
                newName: "IX_Classes_FacultyId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Classes",
                table: "Classes",
                column: "Id");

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
                name: "FK_Classes_Users_FacultyId",
                table: "Classes",
                column: "FacultyId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Classes_Users_ReviewedById",
                table: "Classes",
                column: "ReviewedById",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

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
                name: "FK_GradeRecords_CourseAssignments_CourseAssignmentId",
                table: "GradeRecords",
                column: "CourseAssignmentId",
                principalTable: "CourseAssignments",
                principalColumn: "Id");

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
                name: "FK_SubjectGrades_Classes_SubjectId",
                table: "SubjectGrades",
                column: "SubjectId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SubjectJoinRequests_Classes_SubjectId",
                table: "SubjectJoinRequests",
                column: "SubjectId",
                principalTable: "Classes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Announcements_Classes_SubjectId",
                table: "Announcements");

            migrationBuilder.DropForeignKey(
                name: "FK_ChatConversations_Classes_SubjectId",
                table: "ChatConversations");

            migrationBuilder.DropForeignKey(
                name: "FK_Classes_Users_FacultyId",
                table: "Classes");

            migrationBuilder.DropForeignKey(
                name: "FK_Classes_Users_ReviewedById",
                table: "Classes");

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
                name: "FK_GradeRecords_CourseAssignments_CourseAssignmentId",
                table: "GradeRecords");

            migrationBuilder.DropForeignKey(
                name: "FK_LearningMaterials_Classes_SubjectId",
                table: "LearningMaterials");

            migrationBuilder.DropForeignKey(
                name: "FK_SubjectEnrollments_Classes_SubjectId",
                table: "SubjectEnrollments");

            migrationBuilder.DropForeignKey(
                name: "FK_SubjectGrades_Classes_SubjectId",
                table: "SubjectGrades");

            migrationBuilder.DropForeignKey(
                name: "FK_SubjectJoinRequests_Classes_SubjectId",
                table: "SubjectJoinRequests");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Classes",
                table: "Classes");

            migrationBuilder.RenameTable(
                name: "Classes",
                newName: "Subjects");

            migrationBuilder.RenameIndex(
                name: "IX_Classes_Status",
                table: "Subjects",
                newName: "IX_Subjects_Status");

            migrationBuilder.RenameIndex(
                name: "IX_Classes_ReviewedById",
                table: "Subjects",
                newName: "IX_Subjects_ReviewedById");

            migrationBuilder.RenameIndex(
                name: "IX_Classes_JoinCode",
                table: "Subjects",
                newName: "IX_Subjects_JoinCode");

            migrationBuilder.RenameIndex(
                name: "IX_Classes_FacultyId",
                table: "Subjects",
                newName: "IX_Subjects_FacultyId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Subjects",
                table: "Subjects",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Announcements_Subjects_SubjectId",
                table: "Announcements",
                column: "SubjectId",
                principalTable: "Subjects",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ChatConversations_Subjects_SubjectId",
                table: "ChatConversations",
                column: "SubjectId",
                principalTable: "Subjects",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CourseAssignments_Subjects_SubjectId",
                table: "CourseAssignments",
                column: "SubjectId",
                principalTable: "Subjects",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ExamSchedules_Subjects_SubjectId",
                table: "ExamSchedules",
                column: "SubjectId",
                principalTable: "Subjects",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_GradeRecords_CourseAssignments_CourseAssignmentId",
                table: "GradeRecords",
                column: "CourseAssignmentId",
                principalTable: "CourseAssignments",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_GradeRecords_Subjects_SubjectId",
                table: "GradeRecords",
                column: "SubjectId",
                principalTable: "Subjects",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_LearningMaterials_Subjects_SubjectId",
                table: "LearningMaterials",
                column: "SubjectId",
                principalTable: "Subjects",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SubjectEnrollments_Subjects_SubjectId",
                table: "SubjectEnrollments",
                column: "SubjectId",
                principalTable: "Subjects",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SubjectGrades_Subjects_SubjectId",
                table: "SubjectGrades",
                column: "SubjectId",
                principalTable: "Subjects",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_SubjectJoinRequests_Subjects_SubjectId",
                table: "SubjectJoinRequests",
                column: "SubjectId",
                principalTable: "Subjects",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Subjects_Users_FacultyId",
                table: "Subjects",
                column: "FacultyId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Subjects_Users_ReviewedById",
                table: "Subjects",
                column: "ReviewedById",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
