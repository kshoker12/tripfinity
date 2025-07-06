# TripFinity

## Trip planning made simple

**Team Name:** Team 23  
**Group Members:** Roman Sinkus, Nariman Tavakoli, Karandeep Shoker, Billy Li, Dylan Medjnoun

---

## Description

TripFinity is a group-focused trip planning app built to take the stress out of organizing travel. Whether you’re heading out with close friends or putting together a big group adventure, TripFinity keeps everything in one place. You can create trips, add activities, upload travel docs, chat with your group, and manage shared expenses - all from a simple, easy-to-use dashboard.
The modular widget design in the dashboard is what makes TripFinity unique and provides users with a central application for all their trip planning needs. Each feature such as itineraries, chat, gallery, budget, and more is its own building block on the dashboard. You can toggle them on or off depending on what your trip needs, keeping things clean and customizable.
Looking ahead, we’re planning some exciting additions. These include smart AI tools to suggest future trips, a public trip feed for exploring shared experiences, and a helpful chatbot that can guide you through planning just by chatting with you.



## Milestone 1 (M1)

### Focus: UI Structure and Feature Prototyping

For our first milestone, we laid the groundwork for TripFinity. Our focus was on setting up the visual structure and user interface, getting the dashboard and main features in place so the app is ready for deeper functionality later.

### Here’s what we’ve built so far:

- Initialized the project with React Router and Vite
- Set up a clean folder structure for components, routes, redux store, and modals.
- Designed a flexible, widget-based dashboard layout
- Created and styled key widgets:
  - **Chat** - for trip-related messaginga
  - **Budget** - for splitting shared costs fairly
  - **Document** - for uploading and accessing travel docs
  - **Gallery** - for sharing and viewing trip photos
  - **Interactive Map** - For planning routes and find nearby activities to do during trip.
- Used Tailwind CSS for responsive design
- Integrated Redux for managing app state

By the end of M1, TripFinity has a complete front-end foundation for its trip dashboard which is the core functionality of TripFinity and is ready to connect to back-end features and real-time functionality.


## Milestone 2 (M2)

### Focus: State Management & Implementing Functionality

For Milestone 2, we shifted our focus to building out the logic behind the UI. We connected our widgets to Redux, created meaningful default data, and added actions to allow user interaction. This milestone laid the foundation for making TripFinity not just functional, but dynamic and state-driven.

### Modal-Specific Changes:

- Chat:
  - No new functionality. Already fully functional using redux for saving messages.

- Budget: 
  - Stored all data in a redux slice for easy access throughout the modal.
    - All balances between group members are stored (how much is owed to who).
    - All transactions between group members are stored.
    - All group expenses are stored.

  - Optimized budget modal to create a cleaner user experience by creating three distinct tabs: balance, expenses, and history.
    - Balance: The balance tab outlines who the user owes and how much they owe. Aggregated values for “you owe” and “owes you” are displayed at the button of the modal. A “log payment” button is added to the modal, bringing users to a form which then automatically updates the amount they owe accordingly.
    - Expenses: The expenses tab shows a history of the previous group expenses that anyone made in the group. An add group expense button is now present in the expenses tab, bringing users to a form enabling them to input the price and description of an expense they made (in addition to the date which is automatically added). Submitting a group expense automatically splits the expense amount amongst the different group members.
    - History: The history tab shows a history of the different payments made between different individuals in the group. The list of payments is filtered so that it only includes payments from or to the active user.

- Document Drawer:
  - It’s now functional! Redux slices store the shared drawer for the trip as well as the individual drawer for the personal vault.
    - The personal vault works on a per-user basis. Files and codes added to this are not visible to other users.
    - The shared vault is universal to everyone on this trip.
  - You can now upload and delete documents
  - You can now add and remove codes
  - Visual overhaul to be more consistent with other components

- Gallery:
  - Upload and delete image work as expected
  - Uploaded image previews are fixed and no part of the image is cut off
  - Improvement to the design by changing the number of images shown each row
  - Removed the extra close button when an image is expanded

- Interactive Map
  - You can now search for places and view details. You can also save them to your list which updates the Redux store.
  - You can now plan routes from one place to another, the map will render the routes. You can also save to your list which also updates the Redux store.
  - Modified the data structure for Redux store.
  - Added mock objects for debugging Google Places API without having to trigger unnecessary API requests.

- Itinerary:
  - New widget added to enable users to plan their trips by inputting their desired destination, start date, end date, and an optional trip description
  - Allows user to add activities for each day of the trip to do in multiple categories such as attractions, food & drinks, and shopping. User can also choose a time for the activity.
  - This allows users to access a shared calendar to view upcoming events for the trip.
  - Redux-powered component to allow optimized re-rendering and optimized performance.
    

### Actions to Manipulate Redux Store:
  - Chat
    - addMessage, deleteMessage, sendMessage, votePoll, reactToMessage
  - Budget
    - setCalculatedPaymentsOwed, setGroupPurchases, setTransactions, addTransaction, addGroupPurchase
  - Document Drawer
    - addSharedDocument, removeSharedDocument, addPersonalDocument, removePersonalDocument, addPersonalCode, removePersonalCode, addSharedCode, removeSharedCode
  - Interactive Map
    - savePlace, unsavePlace, updatePlace, saveRoute
  - Gallery
    - setImage, addImage, removeImage
  - Itinerary
    - initItineraryDays, setItineraryMode, addActivity, setCurrentDay

### Running the App:

Build and run the TripFinity application from the `~/team23` directory using Docker Compose:
```bash
docker-compose up
```

### Troubleshooting:
If you see the following error...
```
ERROR: Network "team23_default" needs to be recreated - option "com.docker.network.enable_ipv6" has changed
```
You most likely you ran `docker-compose up` from the incorrect directory. However, you cannot simply just try again from the correct one.
First, make sure you are in the `~/team23` directory and run:
```bash
docker-compose down
```
Then once again run:
```bash
docker-compose up
```

## Milestone 3 (M3)

For Milestone 3, we connected our application to MongoDB and implemented a comprehensive test suite. All data is now persistently stored in the database, and we've created backend API endpoints for all frontend interactions.

### New Features
#### Accounts & Authentication
Users can now create personal accounts and securely log into the application!
The authentication state is generated on the server and securely transmitted to the client, which will be used in subsequent requests to the server, ensuring authenticated requests throughout the user sessions.
- Password security using bcrypt hashing
- JWT token-based authentication for API requests

#### Trip Management
Manage trips through an intuitive Trips View page. 
Create trips by specifying details such as trip name, start/end time, some descriptions, and participants.
Edit trip details directly from the trip dashboard. 
Easily delete trips you no longer need. 
- Add multiple members to trips during creation
- Associate trips with user accounts

#### Data Persistence
Using MongoDB hosted in Atlas to store application data. 
Created an Express server integrated with MongoDB to reliably store application data which our frontend communicates with. 
Ensured data persistence across trips, users, and dashboard widgets, maintaining continuity even after page refreshes. 
- Well-defined Mongoose schemas for all data models
- Document relationships between collections (Users, Trips, etc)

#### Real-Time Dashboard Updates
Implemented live dashboard functionality, providing seamless real-time synchronization between collaborators.
Changes made by any trip collaborator are immediately reflected across all collaborators in the trip, ensuring everyone remains updated with the latest data. 
Implemented using a Socket server via Socket.IO which is an additional layer to our Express server that enables event-based communication between the clients.
- Room-based socket connections for each trip
- Event-based architecture for real-time updates
- Session management for tracking user-trip connections

#### Flexible Dashboard Widgets
Dashboard widgets now come in three predefined sizes. You can now select between small, medium, and large widgets, allowing users to tailor their workspace. 
- All widgets now fully connected to the database
- State synchronization across multiple users
- Widget-specific data models and controllers

### Changes
#### Removal of Temporary User Switching
The temporary user-switching feature has been superseded by the new account system.
The UI element previously used for user-switching now displays the current trip members.

#### Persistent Actions
All user actions are now consistently saved in the database, refreshing page no longer erases changes.
- Chat messages
- Budget transactions
- Itinerary events
- Gallery photos
- Map locations and routes
- Document uploads

### Our API implementation includes:
- Token-based authentication middleware
- Input validation for request data
- Error handling with appropriate status codes
- Transaction support for related operations

### Bug Tracking & Resolution
We're using GitHub Issues to track and manage bugs in our application:
- Bugs are tracked with clear descriptions and labels
- Closed issues document how problems were fixed

#### Refactored All Widgets for Backend Integration
- Modified the data interface for all widgets to align with Mongoose Schema for seamless integration.
- Modified the Redux slices for each widget to use AsyncThunks which emit requests to the socket server to conduct CRUD operations on the widget data.


### Test Suite
The test suite is located at: https://github.students.cs.ubc.ca/CPSC455-2025S/team23/tree/main/backend/test

Our testing approach includes:
- Unit tests for backend components
- API endpoint testing with supertest
- Authentication flow testing with JWT
- In-memory MongoDB for database testing
- Socket communication tests

#### Test Coverage Highlights
- High coverage for critical paths like authentication
- Error case testing for API endpoints
- Mocked dependencies for isolated testing
- In-memory MongoDB for database operation tests

#### Running the Test Suite
Open the project in your command line. Use `cd` to navigate to `./backend`
```bash
cd ./backend
```
To make sure you have all the necessary dependencies to run the test suite, install all the npm dependencies we use:
```bash
npm i
```
The command to run the tests and get a browser window with a HTML document showing results is:
To see the test results, run the following command:
```bash
npm run test-report
```
This will generate an HTML document with the test results at `./backend/test_results/tests/index.html` along with a coverage report at `./backend/test_results/coverage/index.html`. By default, this command will attempt to open the test results in your default browser.

If you wish to simply run the tests without opening the browser, you can run one of the following:
```bash
npm run test	# no coverage report
npm run cover	# with coverage report
```
### Running the App:

Build and run the TripFinity application from the `~/team23` directory using Docker Compose via the following commands:
```bash
docker-compose build --no-cache
docker-compose up
```

Then visit [TripFinity](http://localhost:3000/) to access the app

### Troubleshooting:
If you see the following error...
```
ERROR: Network "team23_default" needs to be recreated - option "com.docker.network.enable_ipv6" has changed
```
You most likely you ran `docker-compose up` from the incorrect directory. However, you cannot simply just try again from the correct one.
First, make sure you are in the `~/team23` directory and run:
```bash
docker-compose down
```
Then once again run:
```bash
docker-compose up
```
