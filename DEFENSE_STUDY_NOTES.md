# ACAPP System Defense Study Notes

Use these notes to explain the system from the user interface through the API and database. Be ready to describe the parts you worked on personally and the parts you understand as part of the whole system. Do not claim a feature was implemented by you alone if work was shared.

## 1. System in one minute

**Academic Centralized App (ACAPP)** is a role based academic web application for Students, Faculty, and Administrators. It brings class records, class schedules, announcements, learning materials, exams, assignments, grades, and communication into one application.

The frontend is a React single page application. It sends JSON requests to an ASP.NET Core REST API. The API applies authentication, authorization, validation, and application rules, then uses Entity Framework Core to read and write Microsoft SQL Server. SignalR supports realtime chat. Email, Gmail, and the optional AI assistant use external providers configured on the API server.

## 2. Architecture and request flow

```mermaid
flowchart LR
    U[Student / Faculty / Admin] --> FE[React + Vite frontend]
    FE -->|HTTPS REST / JSON + JWT| API[ASP.NET Core Web API]
    FE <-->|SignalR hub| API
    API --> S[Application services]
    S --> EF[Entity Framework Core]
    EF --> DB[(Microsoft SQL Server)]
    API --> MAIL[Email / Gmail API]
    API --> AI[OpenRouter, optional]
    API --> STORE[Private backup storage]
```

### Typical request flow

1. A person performs an action in a React page, such as submitting an assignment or requesting a class.
2. A frontend service sends an HTTP request to the API. Authenticated calls include a JWT bearer token.
3. ASP.NET Core routing selects a controller action. Authentication and role authorization run before protected actions.
4. The controller validates the request and calls an application service or uses the database context for its use case.
5. Entity Framework Core translates LINQ queries and entity changes to SQL Server operations.
6. The API returns a status code and JSON DTO. The frontend updates its state and renders the response.

Controllers are the HTTP boundary. Services hold reusable rules such as authentication, email verification, chat access, and notification read state. DTOs define the data sent across the API boundary so the frontend does not need database entities.

## 3. Technology stack

### Frontend

- React 19 for reusable, component based UI.
- JavaScript with ES modules.
- Vite for local development and optimized production builds.
- React Router for URL routing and role specific page trees.
- HTML and CSS for markup, responsive layout, and styling; many pages use custom CSS and inline styles.
- Fetch API for REST calls.
- `@microsoft/signalr` JavaScript client for chat updates.
- OfficeParser for reading supported office documents in the browser.
- npm and `package-lock.json` for dependency management.
- MUI and Emotion packages are present in the dependency manifest, but the current app primarily uses custom CSS and inline styles; describe them as dependencies, not core UI technologies used throughout the app.

### Backend

- C# and ASP.NET Core Web API targeting .NET 10.
- Entity Framework Core with the SQL Server provider.
- Microsoft SQL Server for persistent relational data.
- JWT bearer authentication and role based authorization.
- ASP.NET Core `PasswordHasher<User>` for account password hashes.
- BCrypt for hashing time limited email verification and password reset codes.
- SignalR for realtime chat delivery.
- Data Protection for protecting persisted sensitive OAuth data.
- Swagger/OpenAPI for development API exploration.
- Microsoft SQL Server DACFx for BACPAC database export functionality.

## 4. What each technology is for

Use these explanations when the panel asks “What is X?” or “Why did you use X?”

| Technology / concept | Purpose in ACAPP | Simple defense explanation |
| --- | --- | --- |
| **React** | Builds the interactive screens from reusable components and state. | “React lets us compose the role dashboards and forms from reusable UI components, and update the screen when API data changes.” |
| **JavaScript** | Implements frontend behavior and API calls in the browser. | “JavaScript handles the user interactions and connects the UI to the backend.” |
| **Vite** | Runs the frontend development server and bundles optimized static files for deployment. | “Vite gives us fast development feedback and creates the production frontend bundle.” |
| **npm** | Installs and manages JavaScript packages using `package.json` and the lockfile. | “npm keeps frontend dependencies and their versions reproducible.” |
| **React Router** | Maps browser paths to pages and role-specific layouts. | “React Router handles navigation without reloading the whole site.” |
| **HTML and CSS** | Provide the page structure, responsive layouts, and visual styling. | “HTML describes the UI structure, and CSS controls how it looks and adapts to screen sizes.” |
| **MUI and Emotion** | Optional dependencies listed in `package.json`; the current UI mainly uses custom CSS and inline styles. | “They are available in the frontend dependencies, but most ACAPP screens are styled with our own CSS and inline styles.” |
| **Fetch API** | Sends HTTP requests from frontend services to API endpoints. | “Fetch is how the browser sends JSON requests and receives API responses.” |
| **REST API** | Exposes backend operations over HTTP routes and JSON request/response bodies. | “The API is the contract between frontend and backend; it keeps database access and business rules on the server.” |
| **ASP.NET Core** | Hosts API controllers, middleware, authentication, and realtime endpoints. | “ASP.NET Core is the web framework that receives requests and runs the backend.” |
| **Controller** | Translates an HTTP request into application work and an HTTP response. | “Controllers are the API entry points; they handle routing and HTTP status codes.” |
| **Service layer** | Holds reusable application rules and operations called by controllers. | “Services keep business logic reusable and prevent controllers from owning every detail.” |
| **DTO** | Defines the fields accepted from or returned to clients. | “DTOs shape API data so we expose only the fields clients need, rather than the database entity itself.” |
| **Entity Framework Core (EF Core)** | Maps C# entities and LINQ queries to SQL operations. | “EF Core lets the backend query and update SQL Server through typed C# models.” |
| **EF Core migration** | Versions and applies database schema changes over time. | “A migration is a repeatable schema update that keeps deployed databases aligned with the application model.” |
| **SQL Server** | Persistently stores relational application data. | “SQL Server stores the accounts, classes, grades, submissions, and messages with relationships and constraints.” |
| **JWT** | Carries signed identity and role claims from API login to later requests. | “After login, the API signs a token. The frontend sends it with protected requests, and the API validates its signature and claims.” |
| **JWT bearer authentication** | Extracts and validates a JWT sent in the `Authorization` header. | “Bearer authentication lets the API identify the caller on each request without sending the password again.” |
| **Role-based authorization** | Restricts protected endpoints to specific roles. | “A role claim such as Admin or Faculty controls which server operations the user may call.” |
| **CORS** | Controls which browser origins may call the API. | “CORS is a browser security policy; we allow the frontend origin to call the API while rejecting unconfigured origins.” |
| **PasswordHasher** | Creates and verifies account password hashes. | “We never store the submitted account password itself; ASP.NET Core's password hasher stores a salted hash and verifies later attempts.” |
| **BCrypt** | Hashes short-lived email verification and password reset codes before storage. | “BCrypt protects one-time codes if the verification table is exposed; the code also expires and has limited attempts.” |
| **SignalR** | Opens a realtime connection for server-pushed chat updates. | “SignalR lets new messages arrive without the browser polling the entire conversation repeatedly.” |
| **ASP.NET Data Protection** | Encrypts/protects persisted sensitive app data such as OAuth credentials. | “Data Protection protects sensitive tokens at rest; its key ring must persist so the app can decrypt them after restarts.” |
| **Gmail API and OAuth** | Lets an administrator connect an authorized Gmail account for email features. | “OAuth lets the admin authorize Gmail without storing their Gmail password in ACAPP.” |
| **OpenRouter** | Optional external provider used by the AI assistant endpoint. | “The API calls the configured AI provider server-side, keeping the provider key out of browser code.” |
| **BACPAC / DACFx** | Exports SQL database schema and data as an app-created logical backup. | “A BACPAC is a logical export made through the database connection; it differs from a SQL Server engine `.bak` file.” |
| **Vercel / WebDeploy hosting** | Serves the frontend bundle and deploys/hosts the API, respectively. | “The two layers deploy separately, so frontend configuration and API code must each be published to the right host.” |

### JWT details worth remembering

- JWT means **JSON Web Token**. In ACAPP, the API issues one after successful authentication.
- The token has a header, a payload, and a signature. The signature lets the API detect tampering; the usual JWT payload is encoded, not encrypted, so do not put passwords or secrets in it.
- ACAPP's token includes identity claims such as user ID, name, email, and role. The token expires after one hour in the current implementation.
- The frontend sends it as `Authorization: Bearer <token>`. ASP.NET Core validates signature, issuer, audience, and expiration before protected API actions run.
- A JWT proves identity/claims; it does not itself decide every resource permission. The API must still enforce roles, active account state, ownership, and membership.
- If a token is copied by an attacker before expiration, it can be replayed. HTTPS, secure client handling, short expiry, and careful logout/session handling reduce risk. Never put a JWT in a URL or log it.

### Vite details worth remembering

- Vite is a **frontend build tool and development server**, not the API and not a database.
- During development it serves the React modules and refreshes the browser quickly as code changes.
- For deployment, `npm run build` bundles/minifies the app into static files in `dist/`.
- `VITE_*` environment variables are substituted into the frontend build and can be read by users in the browser. `VITE_API_URL` is suitable for a public API base URL; database passwords and signing secrets are not.
- Since the API URL is embedded during build, changing the hosting setting requires rebuilding and redeploying the frontend.

### Development and deployment tools

- **Visual Studio Code:** editor used to work across the React frontend and C# API in one workspace.
- **.NET CLI:** restores packages, applies EF migrations, runs/builds the API, and creates the publish folder (`dotnet restore`, `dotnet ef database update`, `dotnet run`, `dotnet build`, `dotnet publish`).
- **npm:** installs frontend packages and runs the Vite scripts (`npm ci`, `npm run dev`, `npm run build`).
- **Git and GitHub:** version control and remote repository. A commit records a code change; pushing sends commits to the remote repository. Neither action by itself deploys the application.
- **Vercel:** hosts/builds the static frontend. Its build environment must have the correct `VITE_API_URL` before deployment.
- **MonsterASP WebDeploy:** deploys the published ASP.NET Core API files. WebDeploy's AppOffline rule can temporarily stop an IIS-hosted app during sync when its DLL is locked.
- **SQL Server / hosting database panel:** hosts the live relational database. The API connects using a server-side connection string; credentials must not be included in frontend code.

**Defense distinction:** the account passwords and the one time codes use different hashing mechanisms. Account passwords use ASP.NET Core Identity's `PasswordHasher<User>`. Email verification and reset codes are BCrypt hashed before storage so a code is not stored as plain text.

## 5. User roles and system capabilities

### Student

- View dashboard, classes, academic schedule, exams, deadlines, and grades.
- Join a class through its join code or request enrollment, depending on the workflow.
- View faculty announcements and class learning materials.
- Submit assignment files and view published results.
- Use direct or class chat when eligible.
- Update profile and academic details.

### Faculty

- Manage owned classes, including schedule information and room details.
- Review student class join requests.
- Post announcements and upload class materials.
- Create exam schedules and coursework with deadlines and attachments.
- Review submissions, enter grades, and control when scores are published.
- Communicate with students and administrators.

### Administrator

- Manage users and roles, review account registrations, and approve or reject pending accounts.
- Review and approve faculty class records.
- View user activity and dashboard statistics.
- Manage system settings, Gmail connection, and database backup actions.
- Access admin communication and reporting tools.

The available screens are organized by role. The role based frontend route guard improves navigation and user experience; the API must still enforce authorization because client side checks alone are not a security boundary.

## 6. Important business workflows

### Registration and approval

1. A prospective Student or Faculty requests an email verification code.
2. The API stores a hash of the code, expiration, send time, and failed attempt count; the actual code is sent through the configured email sender.
3. The registration form submits the code and account details.
4. The API validates and consumes the code, creates the account inactive, and writes an `AccountRegistered` user activity event.
5. An administrator approves or rejects the account. Approval activates it and records `AccountApproved`; rejection keeps it inactive and records `AccountRejected`.
6. Login checks the account state and latest lifecycle event. Pending accounts cannot receive a login token and see the waiting-for-approval screen. Rejected accounts receive a rejection message.

The approval event is important because it records who acted and when. `IsActive` is also kept false until approval. Password verification alone does not grant access.

### Class creation and enrollment

1. A Faculty member creates a class with its code, section, schedule, room, year, and related details.
2. The class is stored with a review status.
3. An administrator reviews the class record and approves or declines it.
4. Students can discover eligible approved classes and join using the configured enrollment flow.
5. Enrollment and join requests are persisted separately from the class itself so the system can record student membership and pending decisions.

### Assignments and grades

1. Faculty creates an assignment for a class with instructions, due time, maximum score, and optional attachment.
2. The API stores assignment data and its file content/metadata.
3. A Student uploads a submission; the API associates it with the assignment and student.
4. Faculty reviews submissions and assigns scores.
5. The score can be published when ready. Students only see published scores.

The due date is tracked, but it does not close the upload route. Students can submit or replace an assignment after the deadline; the API compares the UTC upload time with the assignment due time and returns `IsLate`. The Student page warns and confirms late uploads, and Faculty views label them Late. This applies to coursework file submissions; exam records in the current system are schedules, not student exam-file submissions. No database migration is needed because lateness is derived from the existing upload timestamp and due date.

Exam schedules use their own records, including start time, duration, room, and details. Grade records and subject grade periods support assessment scores and academic grade views.

### Chat and read state

- Conversations can be direct or associated with an approved class.
- Conversation membership determines who can read or send messages.
- The API validates chat access before message operations.
- Message records and attachment records are persisted in SQL Server.
- SignalR can deliver new message updates without repeatedly reloading the entire page.
- A conversation member stores a last read message/time. This lets the app derive unread/read state and show message status without modifying every historical message.

## 7. Database design

The data model is relational. `AppDbContext` exposes the entity sets and configures keys, required fields, lengths, indexes, defaults, and relationships. EF Core migrations version schema changes so development and deployed databases can be brought forward consistently.

### Main entities and relationships

| Entity/table concept | Purpose and key relationships |
| --- | --- |
| `Users` | Students, Faculty, and Admin accounts. Has role and active state. Referenced by classes, grades, messages, and audit events. |
| `Classes` (`Subject` entity) | Class metadata, faculty owner, review status, schedule, room, and join code. |
| `ClassEnrollments` | Join entity connecting a Student to a class; prevents modeling a many to many relationship as one field. |
| `SubjectJoinRequests` | Pending/approved/rejected requests linking a Student to a class and recording faculty review. |
| `Announcements` | Faculty announcements attached to a class. |
| `LearningMaterials` | Class resource metadata and file content uploaded by Faculty. |
| `ExamSchedules` | Class exam title, start time, duration, room, and details. |
| `CourseAssignments` | Coursework title, instructions, due time, score cap, and optional attachment. |
| `CourseAssignmentSubmissions` | Student submission file and optional score/publication state for an assignment. |
| `GradeRecords` / `SubjectGrades` | Assessment scores and period/semester grades tied to Student, class, and Faculty as applicable. |
| `ChatConversations` | Direct or class conversation containers. |
| `ChatConversationMembers` | Conversation membership and each member's last read state. |
| `ChatMessages` / `ChatAttachments` | Message text/time and uploaded attachment metadata/content. |
| `UserActivityEvents` | Actor, target, action, details, and UTC timestamp for audit/activity history. |
| `EmailVerificationCodes` | Hashed, expiring verification and reset codes, with send/attempt tracking. |
| `NotificationReadStates` | Per-user read status for notifications. |
| `GmailOAuthCredentials` | Persisted Gmail OAuth credential data protected with ASP.NET Data Protection. |

### Why EF Core migrations?

Migrations describe incremental schema changes as code. They provide a repeatable way to create or update the database without manually editing tables for each release. The API currently runs `Database.MigrateAsync()` during startup, so its configured SQL identity needs migration permissions. For a defense, state which database a migration command targets before running it; a wrong connection string could change the wrong database.

### File storage choice

Several uploaded files are stored as binary content with their metadata in SQL Server. This keeps file records associated with their owning assignment, submission, message, or learning material. It also increases database size, so size limits, backup capacity, and a future object storage option are valid considerations.

## 8. API, validation, and security

### API structure

The API is a REST-style JSON API organized into controllers for authentication, classes, announcements, materials, exams, grades, assignments, chat, notifications, backups, admin Gmail settings, and the assistant. The API base path is `/api`; an HTTP endpoint such as login is a specific route below it. The base path itself is not required to return a web page.

### How the API was implemented

1. **Bootstrap and configuration (`Program.cs`):** The app loads environment configuration, checks that SQL Server, JWT, and production CORS settings exist, then registers the database context, authentication, authorization, rate limiting, SignalR, and application services with ASP.NET Core dependency injection.
2. **Controller routes:** Controllers group related endpoints and use attributes such as `[ApiController]`, `[Route(...)]`, `[HttpGet]`, `[HttpPost]`, and `[Authorize]`. This makes the method, path, and access rules explicit.
3. **Input and identity:** ASP.NET Core binds JSON request bodies to incoming DTOs. For protected routes, JWT middleware validates the bearer token and makes its claims available to the controller as `User`.
4. **Business rules:** The controller checks caller identity, role, and resource access, and calls a service when a rule should be reusable. Examples include password verification, pending-account approval checks, chat membership, and notification read state.
5. **Persistence:** The endpoint queries or updates entities through `AppDbContext`. EF Core executes the SQL query or `SaveChangesAsync()` persists changes; entity relationships and database constraints protect consistency.
6. **Response:** The controller returns a suitable HTTP result such as `Ok(...)`, `BadRequest(...)`, `NotFound(...)`, `Forbid()`, or `Conflict(...)`. Successful data is usually projected to an outgoing DTO, then serialized as JSON for the frontend service.

### API groups in the project

| Route group | Main purpose |
| --- | --- |
| `/api/Auto` | Login, registration, profile, user administration, activity history, and account approval/rejection. The controller class is named `AutoController`, so ASP.NET substitutes `Auto` for `[controller]`. |
| `/api/registration` and `/api/password-reset` | Request and validate email verification or password reset codes. |
| `/api/classes` and `/api/subjects` | Faculty class management, student class discovery/enrollment requests, and admin class review. Both route prefixes are mapped by the class controller. |
| `/api/announcements` | Faculty announcement creation and role-specific announcement retrieval. |
| `/api/materials` | Class learning material upload, listing, download, and deletion. |
| `/api/exams` | Faculty exam schedule management and student exam schedule retrieval. |
| `/api/assignments` | Coursework creation, submission uploads, downloads, scoring, and score publication. |
| `/api/grades` | Faculty grade entry and student-facing published grade queries. |
| `/api/chat` | Conversations, contacts, messages, attachments, and read state. |
| `/api/chat/assistant` | Optional AI assistant request, authenticated and rate limited. |
| `/api/notifications` | Per-user notification read state. |
| `/api/admin/database/backups` | Admin-only backup listing, export, download, deletion, and restore actions. |
| `/api/admin/gmail` | Admin Gmail connection status and OAuth connection flow. |
| `/api/profile/image` | Profile image upload and retrieval. |

### Concrete endpoint walkthroughs

**Login:** The frontend service posts the identifier and password to `POST /api/Auto/login`. `AutoController` calls `AuthService.LoginAsync`. The service locates the account, checks the submitted password with `PasswordHasher<User>`, blocks pending/rejected/inactive accounts, records a successful sign-in, and creates a signed one-hour JWT. The controller returns the response; only then does the frontend store the token and use it on later requests.

**Verified registration:** The frontend first calls `POST /api/registration/verification-code`. The registration verification service creates a random six-digit code, stores its BCrypt hash and expiry/attempt metadata, and sends the code through the configured email sender. The frontend later posts registration details and the code to `POST /api/Auto/register`. `AuthService.RegisterAsync` consumes and verifies the code, validates uniqueness and role-specific data, creates the account inactive, and writes an `AccountRegistered` activity event. Admin-only approval and rejection endpoints record the later decision.

**Role-protected class data:** A client calls a class route with its bearer token. The `[Authorize]` and role attributes restrict the endpoint, then the controller/service checks class ownership or Student enrollment where needed. EF Core queries the allowed rows and the API returns a DTO. A Student cannot gain access merely by changing a URL or JavaScript page because the API repeats the authorization checks.

**Chat:** REST endpoints create conversations, persist messages, fetch history, and update read positions. The API checks the caller is a conversation member and enforces upload type/size limits for attachments. SignalR sends realtime updates to connected clients; SQL Server remains the durable message store.

### Startup and middleware sequence

`Program.cs` configures Swagger only for Development, then routes requests through routing, CORS, authentication, rate limiting, and authorization before mapping controllers and the authorized SignalR hub. During startup it also invokes EF Core migrations against the configured database. This means configuration and database connectivity must be valid before the API can serve requests.

For examples in the code, trace `AuthController.cs` → `AuthService.cs` → `AppDbContext.cs` → the corresponding model and migration. For a class workflow, trace `SubjectsController.cs`; for chat, trace `ChatController.cs`, `ChatHub.cs`, and `ChatAccessService.cs`.

### Authentication and authorization

- On successful login, the API signs a JWT with user ID, name, email, and role claims.
- The token lifetime is one hour in the current implementation.
- The frontend sends the token as `Authorization: Bearer <token>` for protected requests.
- `[Authorize]` requires authentication. `[Authorize(Roles = "Admin")]` restricts an action to Admin claims.
- API handlers also check resource ownership/membership where needed (for example, Faculty ownership of a class or a user's membership in a chat).
- A frontend route guard redirects users to the right role area, but backend authorization is what protects data and actions.

### Other safeguards

- Registration and password reset codes expire, have attempt limits, and are stored as hashes.
- Password reset responses are designed not to disclose whether an email is registered.
- Rate limiter policies are configured for code requests and the assistant endpoint.
- CORS permits configured frontend origins; production requires an explicit allowed origin.
- File-backed database backup storage is kept outside the public web root.
- API secrets are configured server side, not in browser assets or committed `.env` files.
- Timestamps are stored/handled as UTC where applicable, then formatted for the user's locale in the UI.

## 9. Database backups and deployment

The Admin backup tool creates **BACPAC exports** through the API and stores them in a configured private writable folder. A BACPAC is a logical database export; it is different from a SQL Server `.bak` backup. On hosted environments, SQL Server's service account may not be able to write to an application server path, which is why the app-driven BACPAC export is used.

Frontend and API deploy separately:

- Frontend: configure `VITE_API_URL` in the frontend build environment and build the static `dist/` folder.
- API: configure SQL, JWT, CORS, and optional integration settings on the host; run `dotnet publish` and deploy the publish output.
- Database: ensure migrations have been applied to the correct online SQL Server database.
- If WebDeploy cannot overwrite a locked API DLL, enable its AppOffline rule for the sync.
- Persist Data Protection keys and backup storage across restarts if those features are expected to retain state.

## 10. How to explain implementation work

Use this as a truthful outline, and adjust it to match your individual contribution:

- Organized role-specific experiences for Student, Faculty, and Admin rather than exposing one generic dashboard.
- Built the flow between React screens, frontend service modules, API routes, and persistent database records.
- Worked on academic operations including classes/schedules, exams and schoolwork, materials, announcements, and grades.
- Added or refined administrative workflows such as class review, user activity, registration approval/rejection, and database backup management.
- Improved message read indicators and chat behavior using persisted read positions and realtime updates.
- Used EF Core entities and migrations to keep the SQL schema aligned with application features.
- Built and deployed the frontend and API as separate services, with environment-based configuration for their connection.

When asked about a feature, walk through **user action → frontend component/service → API endpoint/controller → business rule → EF Core/database change → response shown in the UI**. Point to the relevant code rather than describing only the screen.

## 11. Verification and testing notes

The repository does not currently contain a dedicated automated test project. For the defense, be accurate: explain that the projects were built and key flows were manually verified in the app. Useful scenarios to demonstrate or describe include:

1. Valid and invalid login; pending approval blocked with the correct message.
2. Student/Faculty registration code request, verification, and admin approval/rejection.
3. Faculty creates or edits a class and Admin reviews it.
4. Student requests/joins a class and sees only appropriate class data.
5. Faculty posts a class announcement/material, creates coursework, grades a submission, and publishes a score. Verify an on-time upload is not marked late and an after-deadline upload is accepted and marked late.
6. Chat send/read state across two accounts.
7. Admin creates and lists a database export, then downloads it.

Frontend builds use `npm run build`. API compilation can be checked with `dotnet build acapp-api.csproj -c Release` from `acapp-api/`. A successful build verifies compilation, not every business scenario.

## 12. Likely defense questions

### What problem does ACAPP solve?

It centralizes academic information and workflows that would otherwise be split across class schedules, announcements, assignments, grades, files, and separate communication tools. Role-specific access gives Students, Faculty, and Admins the tools relevant to their responsibilities.

### Why use a separate API instead of letting React connect to SQL Server?

The browser must not hold database credentials or directly control database queries. The API centralizes validation, business rules, authentication, authorization, and persistence. It also gives other clients a consistent interface later.

### What is the difference between authentication and authorization?

Authentication establishes who the user is, for example by verifying credentials and issuing a JWT. Authorization decides which protected operation that authenticated identity can perform, based on role and resource access.

### Why are there both React role guards and API role attributes?

React guards control navigation and prevent confusing access to the wrong screens. They can be bypassed in a browser, so the API independently checks the token and role before exposing protected data or actions.

### How do you avoid exposing a password in the database?

The API stores a password hash produced by ASP.NET Core Identity's password hasher, not the raw password. On login, it verifies the submitted password against that hash. Verification codes are also stored as hashes and are short lived.

### Why use SQL Server and EF Core?

The data has clear relationships: users own classes, classes have enrollments and learning resources, assignments have submissions, and conversations have members and messages. SQL Server enforces relational constraints, while EF Core lets the API work with strongly typed entities and version schema changes with migrations.

### How is a Student prevented from viewing another class's private data?

The API authenticates the caller, checks role and relevant ownership or enrollment/membership, and queries only records the caller is allowed to access. Hiding a page or button in React is not sufficient by itself.

### Why use SignalR for chat?

Chat benefits from server-pushed events so a new message can arrive without repeatedly polling for the full conversation. The database remains the durable source of message history; SignalR transports realtime notifications/updates.

### How does account approval work?

Email verification proves access to the email address. It does not grant application access. The API creates the account inactive, tracks its registration in the activity log, and refuses login until an administrator records approval. Rejection is also recorded and keeps access blocked.

### What is an EF Core migration?

It is a versioned schema change that describes how to move the database from one model version to another. This provides a repeatable deployment process and keeps the database aligned with code.

### What does a BACPAC contain, and how is it different from `.bak`?

A BACPAC is a logical export of schema and data. A `.bak` is a native SQL Server backup created by the SQL Server engine and usually requires the engine to access a filesystem path. The app uses BACPAC export because hosted SQL Server often cannot write a `.bak` into the web application's storage.

### Where are secrets stored?

Database credentials, JWT signing secrets, OAuth credentials, and AI provider keys belong in private API host settings or a local ignored `.env` file. They must not be put in React code because frontend variables become visible in the browser bundle.

### What happens if the API is down?

The frontend cannot load or save server-backed data and should show an error/retry state. The UI does not replace the API or database; the API and database need monitoring and recoverable backups.

### What would you improve next?

Good next steps include adding automated API and component tests, strengthening deployment health checks and observability, adding pagination and performance metrics for large datasets, and considering object storage for large files as database size grows.

## 13. More term questions and answers

### What is a single page application?

A single page application loads the frontend shell once and changes the visible page in the browser as the user navigates. React Router changes the route and renders another screen without a full document reload for every page.

### What is a component?

A component is a reusable piece of UI with its own markup, behavior, and sometimes state. For example, dashboards can be assembled from navigation, cards, lists, forms, and dialogs.

### What is state in React?

State is data a component needs to render and update over time. When state changes, React renders the affected UI again. API response data, form input, loading flags, and errors are examples.

### What is a frontend service module?

It is a place to keep API request logic separate from page rendering. A page calls a service function; the service sends the request, handles response parsing, and returns data or an error.

### What is JSON?

JSON is a text format for structured data. ACAPP's frontend sends JSON request bodies to API routes and receives JSON responses, except where a route returns a file.

### What is an HTTP status code?

It is a standard number that describes the result of a request. For example, 200 means the request succeeded, 400 means the request was invalid or not accepted, 401 means authentication is missing/invalid, 403 means access is forbidden, and 404 means the resource or route was not found.

### What is dependency injection?

Dependency injection lets the application provide a class with the services it needs instead of constructing those dependencies internally. ASP.NET Core registers services such as `AuthService`, `AppDbContext`, and the password hasher in its container, then supplies them to controllers or services.

### What is middleware?

Middleware is code in the ASP.NET Core request pipeline that can inspect or handle requests and responses. Authentication, authorization, CORS, and rate limiting are configured as part of that pipeline.

### What is an ORM?

An object-relational mapper connects application objects to relational database records. EF Core is ACAPP's ORM: it maps entity classes to tables and translates LINQ queries into SQL.

### What is the difference between an entity and a DTO?

An entity models data persisted by the application and may include database relationships. A DTO is shaped for a particular API request or response. Returning DTOs helps avoid exposing internal entity fields and lets the API control its public contract.

### What is a primary key?

A primary key uniquely identifies a row in a table. ACAPP entities generally use an integer `Id` as the primary key; some join/state tables use a composite or natural key where appropriate.

### What is a foreign key?

A foreign key links one table to a related table and helps enforce referential integrity. For example, an assignment submission references its assignment and submitting Student.

### What is a many-to-many relationship?

It means records on both sides can be related to multiple records on the other side. Students can belong to several classes and each class can contain several Students, so ACAPP uses an enrollment join entity between Users and Classes.

### Why use database indexes?

An index helps SQL Server find rows efficiently for common lookups, such as a unique username or email. Indexes speed up reads for indexed columns but take storage and add work to inserts/updates, so they should support real query patterns.

### What is data validation?

Validation checks that input is complete and acceptable before the system processes it. Frontend checks improve feedback, but the API must validate too because clients can be bypassed or modified.

### What is rate limiting?

Rate limiting restricts how frequently requests can be made in a time window. ACAPP uses it on code request and AI assistant paths to reduce abuse and protect external services.

### What is CORS, and does it authenticate users?

CORS is a browser rule that controls cross-origin requests. It is not authentication and does not stop a non-browser client from calling an endpoint. JWT authentication and API authorization protect the endpoints.

### What does stateless authentication mean?

With JWT bearer authentication, the API validates a signed token sent on each request rather than relying on an in-memory server session for every user. The database still stores account and application data, and the API still checks authorization and relevant current account state.

### Is a JWT encrypted?

Usually, no. Its payload is encoded so it can be transmitted, and its signature detects tampering. Do not put secrets or passwords into claims. HTTPS protects the token while it travels over the network.

### How does an OTP differ from a password?

An OTP is a short-lived code used for one verification step, such as proving email access or resetting a password. It expires and has a limited number of attempts. A password is a long-term credential and is stored as a password hash.

### What happens if an email code is guessed repeatedly?

The verification record tracks failed attempts and stops accepting the code after the configured limit. The request endpoints also use rate limiting to limit repeated requests from a client/IP.

### What is SignalR Hub?

A Hub is a server endpoint used by SignalR to manage realtime connections and messages. The chat client establishes a connection to the Hub; the API still persists messages and checks conversation access through its normal server rules.

### Why keep read state in a conversation member record?

The last read message/time belongs to a particular user in a particular conversation, not to the message globally. Storing it per member lets the app calculate unread state for each person without changing every message when a conversation is opened.

### What is the difference between an exam schedule and an assignment?

An exam schedule represents a timed event with a start time, duration, and room. An assignment represents coursework with instructions, a due time, possible attached files, submissions, and scoring.

### What is the difference between submitting and publishing a grade?

Submitting records a score in the system. Publishing controls whether the Student can see that score. Keeping those steps separate lets Faculty review scores before releasing them.

### What happens when an assignment is submitted after its deadline?

The Student can still upload or replace the file. The API records the upload timestamp and compares it with the assignment due time. If the upload is at or after the deadline, the response and submission list mark it late, and the Faculty view shows a Late label. The deadline is a late-status boundary, not a hard upload lock.

### Why are frontend and backend deployments separate?

The frontend is compiled into static browser assets, while the backend is a running .NET service connected to SQL Server. Each has different build output, configuration, runtime needs, and deployment steps. A frontend-only deploy does not update backend rules, and an API-only deploy does not replace frontend assets.

### What is `npm ci`?

It installs the exact dependency versions recorded in `package-lock.json`, producing a more reproducible install than resolving fresh version ranges. It is commonly used in build/deployment environments.

### What is the `dist` folder?

It contains the production frontend files emitted by Vite's build command. A static host serves these files; the source React code is bundled and optimized before deployment.

### What does `dotnet publish` do?

It compiles the .NET API and gathers the runtime files and dependencies needed for deployment into a publish folder. That output is deployed to the ASP.NET Core host; the source project folder itself is not the deployment package.

### What is an environment variable?

It is configuration provided outside the source code, such as a database connection string or allowed CORS origin. This makes it possible to use different settings for development and production and keep secrets out of source control.

### Why is the API base URL not necessarily a webpage?

The base URL identifies where API routes live. It may not define a route for the root path, and protected or POST endpoints need the correct method, body, and authentication. A 404 at the base path does not by itself prove every API route is unavailable.

### What is the biggest current testing limitation?

There is no dedicated automated test project in the repository. Builds catch compile/bundle problems, while business flows need manual verification. Adding unit tests for services and integration tests for API/database workflows is a sensible next improvement.

## 14. Last-minute defense checklist

- Know the purpose of ACAPP and the responsibility of each role.
- Be able to draw the browser → API → service/EF Core → SQL Server flow.
- Explain JWT, role authorization, OTP verification, and admin approval in plain language.
- Know the difference between a BACPAC and `.bak`.
- Remember that the frontend/API are separate deployments and the API base path is not itself a webpage.
- Be honest about your own contribution and the limits of automated testing.
- Never read passwords or production secrets aloud or include them in slides.
