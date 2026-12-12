\# SmartTask – Productivity Dashboard



\## Project Overview

SmartTask is a full-stack task management application developed as part of the Cognifyz IT Solutions Full Stack Development Internship.



It allows users to register, log in, create tasks, view their tasks, update task details and delete tasks. User accounts and tasks are stored in an SQLite database.



\## Technologies Used

\- HTML5

\- CSS3

\- Bootstrap 5

\- JavaScript

\- Node.js

\- Express.js

\- EJS

\- SQLite

\- bcryptjs

\- JSON Web Token (JWT)

\- dotenv



\## Features



\### User Authentication

\- User registration and login

\- Password hashing using bcrypt

\- JWT-based authentication

\- Protected task API endpoints



\### Task Management

\- Create new tasks

\- View saved tasks

\- Update existing tasks

\- Delete tasks

\- Store tasks in SQLite



\### User Interface

\- Responsive Bootstrap dashboard

\- Form validation

\- Password-strength indicator

\- Live task preview

\- Description character counter



\## Internship Tasks Implemented



\*\*Task 1 – HTML Forms and Server Integration\*\*

Created forms and integrated the application with Express and EJS.



\*\*Task 3 – CSS and Responsive Design\*\*

Designed the dashboard using CSS and Bootstrap.



\*\*Task 4 – JavaScript Interactivity\*\*

Implemented form validation, password-strength feedback, live preview and character counting.



\*\*Task 5 – REST API CRUD Operations\*\*

Implemented create, read, update and delete operations for tasks.



\*\*Task 6 – Authentication and Security\*\*

Implemented password hashing, JWT authentication and protected API routes.



\## Project Structure



```text

Cognifyz-Internship/

├── database/

│   ├── db.js

│   └── smarttask.db

├── public/

│   ├── css/

│   │   └── style.css

│   └── js/

│       └── app.js

├── routes/

├── screenshots/

├── task-documents/

├── views/

│   └── index.ejs

├── server.js

├── package.json

├── package-lock.json

├── .env.example

└── README.md

```



\## How to Run the Project



1\. Install Node.js.

2\. Open the project folder in a terminal.

3\. Install dependencies:



```bash

npm install

```



4\. Create a `.env` file using `.env.example` and configure a secure JWT secret.

5\. Start the application:



```bash

npm start

```



6\. Open your browser:



```text

http://localhost:3000

```



\## API Endpoints



| Method | Endpoint | Purpose |

|---|---|---|

| POST | /api/register | Register a user |

| POST | /api/login | Log in |

| POST | /api/tasks | Create a task |

| GET | /api/tasks | View tasks |

| PUT | /api/tasks/:id | Update a task |

| DELETE | /api/tasks/:id | Delete a task |



Task endpoints require authentication.



\## Database



SQLite is used to store user information and tasks. Passwords are stored as bcrypt hashes rather than plain text.



\## Testing



The application was tested for:

\- User registration and login

\- Password-strength feedback

\- Task creation

\- Task updating and deletion

\- Task persistence after refreshing and logging in again

\- Database connectivity



\## Future Improvements



\- Task due dates and priority levels

\- Search and filtering

\- Task completion tracking

\- Deployment to a hosting platform



\---



\*\*Project:\*\* SmartTask – Productivity Dashboard  

\*\*Internship:\*\* Cognifyz IT Solutions – Full Stack Development

