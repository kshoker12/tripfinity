# TripFinity

## Trip planning made simple

**Team Name:** Team 23  
**Group Members:** Roman Sinkus, Nariman Tavakoli, Karandeep Shoker, Billy Li, Dylan Medjnoun

### App Summary

TripFinity is a comprehensive collaborative trip planning platform that eliminates the stress and fragmentation of organizing group travel via an innovative widget-based dashboard. The platform consolidates essential travel tools, including a real-time chat with polling, sophisticated expense splitting, detailed itinerary planning, document management with PDF preview, photo galleries, Google Maps integration, and AI-powered assistance into a single intuitive interface. All features synchronize in real-time between collaborators, enabling seamless group coordination from initial planning through trip completion.

---
## Milestone 5 (M5)

### 1\. Demo

* Smart split:  
  1. Users can split costs between different users evenly or with custom splits. Debts are automatically recalculated as members log payments and add additional group purchases resulting in the optimal method to settle debts.  
       <img width="973" alt="Smart Split Payment History" src="https://github.students.cs.ubc.ca/CPSC455-2025S/team23/assets/16994/fbdf2e3a-5e92-4fa7-b157-97ebfdba6c0d">
       <img width="981" alt="Smart Split Group Expenses" src="https://github.students.cs.ubc.ca/CPSC455-2025S/team23/assets/16994/b8fc9fad-826d-4691-803a-a9249ec1e96f">
        <img width="980" alt="Smart Split Balance" src="https://github.students.cs.ubc.ca/CPSC455-2025S/team23/assets/16994/bb20c119-f9ec-4776-ba69-5820ec244783">


* Trip recommendation:  
  1. Users can get recommendations for new trips using the trip recommendation system. They can enter a series of inputs to create a more tailored suggestion and can choose to include their previous trip data when requesting recommendations.  
     <img width="1029" alt="Trip Recommendations Inputs" src="https://github.students.cs.ubc.ca/CPSC455-2025S/team23/assets/16994/0b679ab8-0716-4792-a59c-3b6c1040927f">
     <img width="1075" alt="Trip Recommendations" src="https://github.students.cs.ubc.ca/CPSC455-2025S/team23/assets/16994/5d6bdef5-2143-4add-add6-610ad474ab73">

* Itinerary and Activity recommendation:  
  1. Based on the context of the trip, users can get activity recommendations with the click of a button and auto-populate activities in the itinerary modal. These recommendations don’t only take into account the location, but also description, date of trip, etc. in order to provide the user with properly tailored recommendations.
 <img width="1920" alt="Itineraries Add Activity Populated" src="https://github.students.cs.ubc.ca/CPSC455-2025S/team23/assets/16994/91fffd3c-b6b3-40de-a5a8-bafb111ee04d">
 <img width="1920" alt="Itineraries Activity Recommendations" src="https://github.students.cs.ubc.ca/CPSC455-2025S/team23/assets/16994/e731c991-a56f-4562-b06a-c8dc013b174d">

     
* Real-time updates between collaborators:  
  1. Users can receive realtime updates from other collaborators without needing to refresh the page allowing for rapid updates and synchronized working environments between users.

https://github.students.cs.ubc.ca/CPSC455-2025S/team23/assets/22144/244b37b3-9156-4d44-a002-3d7a4c8a646d



* Document upload:
  1. Users can upload documents which are accessible to the entire group as well as store their own personal documents.
  <img width="1073" alt="Document Drawer" src="https://github.students.cs.ubc.ca/CPSC455-2025S/team23/assets/16994/c0ab3916-ebab-4e2d-aacf-0423c829a98f">
  
* Photo gallery:
  1. Users can bulk upload photos which are accessible to everyone in the group as well as download any images present in the gallery.
  <img width="1058" alt="Gallery" src="https://github.students.cs.ubc.ca/CPSC455-2025S/team23/assets/16994/333e0af4-e7e4-49ec-93eb-47eb9c53c186">

    
    
* Interactive map:  
  1. Users can search for destinations with an interactive map, plan routes, and set waypoints.
 <img width="1029" alt="Map" src="https://github.students.cs.ubc.ca/CPSC455-2025S/team23/assets/16994/62cbae9a-8571-417e-9132-0dc2828405f4">

       
* Customizable widget dashboard:  
  1. Users can resize widget previews to personalize their dashboard as well as rearrange widgets, and hide them by adding them to a widget drawer. These widgets can later be retrieved.
  ![Widget Gif](https://github.students.cs.ubc.ca/CPSC455-2025S/team23/assets/26778/5551f445-8df1-4d27-acbd-524686d04bc3)

     
* Group history:  
  1. Users can see a log of all the different actions made by group members so they can see at a glance all the different updates in the application. This synergizes the feature-rich nature of the application.
  <img width="796" alt="Activity History" src="https://github.students.cs.ubc.ca/CPSC455-2025S/team23/assets/16994/16ba329a-261d-45d0-a2d7-9725e2c2785c">


### 2\. Update the goals list

* Minimal  
  1. **\[Completed\]** Users can create an account, securely login, and access their trips and personal data. \[See “Task Breakdown” for detailed breakdown of task\]  
  2. **\[Completed\]** Users can create new trips, set destinations, and invite friends to collaborate with and plan trips in real time through live sync.   
  3. **\[Completed\]** Users can create and organize notes, upload travel documents, store images, and keep track of Airbnb/Vrbo entry codes.  
  4. **\[Completed\]** Users can upload shared expenses and the widget automatically divides shared expenses based on the method the user desires (equal, charge to one person, custom). Users can view how much they are owed from others and how much they owe. \[See “Task Breakdown” for detailed breakdown of task\]  
     1. Adjustment: Instead of custom cost splits being made using percentages, these custom splits are defined using the dollar amount.  
  5. **\[Completed\]** Each trip includes an itinerary view with a calendar that displays events like flights, dinners, or tours. This keeps the group updated on daily plans.  
* Standard  
  1. **\[Completed\]** Users can quickly invite other users to their trip by searching for their username.  
     1. Adjustment: This feature was modified from “building a friend list and inviting people from the friends list”. Since the application is a collaborative productivity tool and not a social media platform, we changed this requirement to inviting someone via username since we decided the application made more sense to not have a “friends list” (similar to google docs). We spoke with both Chris and Ansh about this and they both approved this change.  
  2. **\[Completed\]** Users can create and participate in polls to help decide destinations, activities, or meal plans. Results are displayed in real-time to help groups reach consensus faster.  
  3. **\[Completed\]** A real-time chat widget allows group members to communicate in real time about trip planning. Messages are organized per trip and retained after trip completion for future reference.  
  4. **\[Completed\]** Users can upload and view trip photos via the gallery widget, with all photos stored in the database and accessible to all trip collaborators.  
     1. Adjustment: This feature initially entailed integration with Google Drive/Google Photos, but since people may not have google drive accounts it makes more sense for the prototype to simply store these photos in the database. Chris agreed with this change and Ansh approved as well.  
  5. **\[Completed\]** Users have access to an interactive map powered by Google Maps API to explore amenities, plan routes, and discover activities.  
  6. **\[Completed\]** All collaborators in a trip can make edits in the dashboard widgets, edit trip details, and add/remove members. This feature follows a similar workflow to other collaborative productivity applications like Google Docs and Canva.  
     1. Adjustment: This requirement initially entailed one trip creator who could edit the permissions of the different users in the trip, but after further developing the user experience, we decided it made more sense for all collaborators to have the same access level to reduce unnecessary complexity for the user. Both Chris and Ansh approved this change.  
* Stretch  
  1. **\[Completed\]** Users can use an AI chatbot to ask questions and get suggestions for each trip. This chatbot responds in a controlled and focused manner to users' questions by being concise and informative. It also has the context of the user's trip, so users don't need to explicitly mention trip details. The chatbot also remembers previous chats, allowing users to have threaded conversations.  
  2. **\[Completed\]** Users can get recommendations based on popular travel destinations and if they have pre-existing active or previous trips, the recommendation will take this information into account. Users are able to access this feature on the “Your Trips” page when adding a new trip.  
  3. **\[Completed\]** Users can press "Get Recommendations" in the itinerary widget and receive focused suggestions based on the activities they are currently planning for the trip. They can then press the "Add Activity" button, choose a time, and add the suggested activity to their itinerary.  
  4. **\[Completed\]** Users can drag to rearrange and resize widgets according to their preferences to create a more customized layout. They can also hide widgets they don't need and add hidden widgets back from the widget drawer. Finally, the custom layout is persisted across sessions.  
  5. **\[Dropped\]** Users can publish their trips to a public feed where others can browse and get inspiration for their own trips. We are uncertain if we will implement this feature and have discussed with Chris and Ansh that we will likely drop this stretch goal.  
     1. Replacement: **\[Completed\]** Integrated logging system that monitors widgets across the application to serve as a central hub for the latest updates across all users in a group. It helps users stay up to date with changes on the trip dashboard and supports auditing of key trip-related events. It also incorporates a system of pagination for all activity logs and allows users to filter by widget.

### 3\. Updated non-trivial elements

| Feature | Description | Status |
| :---- | :---- | :---- |
| AI Chatbot | Context-aware chatbot with detailed knowledge of each trip, streaming responses token-by-token for real-time markdown rendering, injected trip data for better relevance, persistent chat history, and precision-crafted prompts to deliver helpful, high-quality suggestions in threaded conversations. | Completed |
| Trip Recommendation System | AI-powered recommendation engine using OpenAI to analyze user preferences, past travel choices, and trending destinations. Delivers personalized suggestions with optimized performance by utilizing streaming infrastructure and precise prompt design for accurate, meaningful trip recommendations. | Completed |
| Live Sync via Socket Server | Robust real-time synchronization infrastructure handling secure, isolated socket rooms for each trip, consistent broadcasting to reflect frequent updates across widgets, precise user session tracking, and resilient reconnection logic ensuring a stable, scalable, and secure collaboration environment. | Completed |
| Smart Cost-Split Budget | Smart expense management enables real-time splitting and tracking of trip finances. Features robust mathematical logic for fair and customizable expense splits, dynamic recalculation when adding new payments or expenses, complex debt handling, and accurate real-time balance updates with user-friendly comma-separated formatting. | Completed |
| Itinerary with AI-powered Recommendations | Dynamic day-by-day activity planning powered by AI-generated activity suggestions tailored to current trip details. Features real-time updates when adding new content for seamless collaboration, context-aware AI recommendations, and intuitive snackbar notifications to enhance user interaction and feedback. | Completed |
| Real-time Chat | Interactive chat featuring reactions, polls, message pinning, and real-time messaging tightly integrated with our resilient socket infrastructure. Offers seamless, synchronized communication to enhance collaboration throughout trips. | Completed |
| Document Drawer | Enhanced file management supporting PDFs and images, with thumbnails generated for collective views, file previews, optimized loading speeds, and improved backend architecture for reliable document handling. | Completed |
| Interactive Map | Interactive mapping using Google Maps API, providing easy location searches, detailed route planning, waypoint management, direction assistance, and reliable location saving with comprehensive error handling. | Completed |
| Gallery | User-friendly gallery supporting image uploads with autoplay carousel dashboard preview, download feature, quick-loading image preview via lightbox, and instant real-time photo sharing among trip members. | Completed |
| Widget Drawer \+ Dashboard Customization | Highly customizable drag-and-drop dashboard powered by GridStack and React. Supports flexible widget rearrangement, resizing, easy click-to-add functionality, persistent and synchronized layouts, fully responsive design, and smooth animations, providing users a personalized and interactive interface experience. | Completed |
| Activity History | Integrated logging system that monitors widgets across the application to serve as a central hub for the latest updates across all users in a group. It helps users stay up to date with changes on the trip dashboard and supports auditing of key trip-related events. It also incorporates a system of pagination for all activity logs and allows users to filter by widget. | Completed |

### 4\. M5 highlights:

* Added:  
  1. AI-powered trip recommendations: Users can get recommendations for new trips using the trip recommendation system. They can enter a series of inputs to create a more tailored suggestion and can choose to include their previous trip data when requesting recommendations.  
  2. AI-powered activity recommendations: Within the itineraries widget, when a user opens the \`Add Activity\` Panel, they now have a new option to get recommendations. This feature generates recommended activities for the user based on the trip information. Users can then choose from recommendations and add to their trip. As more activities are added to trips, the quality of responses gets better as now there is more context for the recommendation system.   
  3. Activity History: The Activity history feature maintains a record of each \`ADD\`, \`EDIT\`, and \`DELETE\` operation which occurred in the trip for each widget and who conducted the operation and a timestamp as well. This allows users to get a summary of latest updates in the trip and also is useful for auditing purposes.   
  4. Snackbar: The app is now powered with a snackbar that provides a nice interface to present information, warnings, and error messages in real time. The snackbar uses a message queue that can show multiple messages at a time.  
* Changed:  
  1. Overall UI Redesign: The UI has been redesigned to maintain a consistent sage theme throughout the application, glass polymorphism accents, and gentle gradients. Each modal and widget preview has been adjusted to create a more uniform user experience. The overall dashboard, each individual modal, the trip details page, and the trips page were all included in this redesign.  
* Removed:  
  1. N/A (nothing has been removed during this milestone)  
* Dropped:  
  1. N/A (nothing has been dropped during this milestone)

---

## Milestone 4 (M4)

### App Summary

TripFinity is a comprehensive collaborative trip planning platform that eliminates the stress and fragmentation of organizing group travel via an innovative widget-based dashboard. The platform consolidates essential travel tools, including a real-time chat with polling, sophisticated expense splitting, detailed itinerary planning, document management with PDF preview, photo galleries, Google Maps integration, and AI-powered assistance into a single intuitive interface. All features synchronize in real-time between collaborators, enabling seamless group coordination from initial planning through trip completion.

### Standard Goals

* **\[Completed\]** Users can quickly invite other users to their trip by searching for their username.  
  * This feature was modified from “building a friend list and inviting people from the friends list”. Since the application is a collaborative productivity tool and not a social media platform, we changed this requirement to inviting someone via username since we decided the application made more sense to not have a “friends list” (similar to google docs). We spoke with both Chris and Ansh about this and they both approved this change.  
* **\[Completed\]** Users can create and participate in polls to help decide destinations, activities, or meal plans. Results are displayed in real-time to help groups reach consensus faster.  
* **\[Completed\]** A real-time chat widget allows group members to communicate in real time about trip planning. Messages are organized per trip and retained after trip completion for future reference.  
* **\[Completed\]** Users can upload and view trip photos via the gallery widget, with all photos stored in the database and accessible to all trip collaborators.  
  * This feature initially entailed integration with Google Drive/Google Photos, but since people may not have google drive accounts it makes more sense for the prototype to simply store these photos in the database. Chris agreed with this change and Ansh approved as well.  
* **\[Completed\]** Users have access to an interactive map powered by Google Maps API to explore amenities, plan routes, and discover activities.  
* **\[Completed\]** All collaborators in a trip can make edits in the dashboard widgets, edit trip details, and add/remove members. This feature follows a similar workflow to other collaborative productivity applications like Google Docs and Canva.  
  * This requirement initially entailed one trip creator who could edit the permissions of the different users in the trip, but after further developing the user experience, we decided it made more sense for all collaborators to have the same access level to reduce unnecessary complexity for the user. Both Chris and Ansh approved this change.

### Stretch Goals

* **\[In-testing\]** Users can use an AI chatbot to ask questions and get suggestions for each trip. This chatbot responds in a controlled and focused manner to users' questions by being concise and informative. It also has the context of the user's trip, so users don't need to explicitly mention trip details. The chatbot also remembers previous chats, allowing users to have threaded conversations.  
* **\[Not started\]** Users can get recommendations based on popular travel destinations and if they have pre-existing active or previous trips, the recommendation will take this information into account. Users are able to access this feature on the “Your Trips” page when adding a new trip.  
* **\[Not started\]** Users can press "Get Recommendations" in the itinerary widget and receive focused suggestions based on the activities they are currently planning for the trip. They can then press the "Add Activity" button, choose a time, and add the suggested activity to their itinerary.  
* **\[In-development\]** Users can drag to rearrange and resize widgets according to their preferences to create a more customized layout. They can also hide widgets they don't need and add hidden widgets back from the widget drawer. Finally, the custom layout is persisted across sessions.  
* **\[Dropped\]** Users can publish their trips to a public feed where others can browse and get inspiration for their own trips. We are uncertain if we will implement this feature and have discussed with Chris and Ansh that we will likely drop this stretch goal.  
  * Replacement: **\[Not started\]** Connect widgets together for a more integrated and cohesive experience. This would entail creating a log of the different events that occur throughout the application as well as other integrations between widgets (e.g. Activities in Itineraries can have a cost associated with it).

### Non-Trivial Elements

| Feature | Description | Status |
| :---- | :---- | :---- |
| **AI Chatbot** | This feature takes into account the context of the trip and was technically challenging as we are streaming the chatbot's response, which mimics the behavior of real chatbots. We also have to correctly parse the input into a suitable markdown format to display as properly formatted markdown content. | In-Testing |
| **Socket Server** | We implemented a socket server that allows our application to handle real-time updates, which is important for a collaborative application. This requires managing socket rooms for each trip and programmatically making users join and leave socket rooms based on the trip they are viewing in the dashboard. This required careful management and a scalable architecture. | Completed |
| **Cost-Split budget feature** | Equal and custom unequal expense splits, complex debt calculation between individuals, and comprehensive transaction history tracking with real-time balance updates. | Completed |
| **Itineraries** | The itinerary feature allows users to add activities to their trip and plan out each day. This feature was challenging since it requires managing state for each day and is integrated with the socket server to obtain real-time updates so each group member stays synchronized and sees the same activities with live updates when changes occur. | Completed |
| **Real-time chat** | Real-time chat feature allows users to send messages, react to messages, pin messages, and create polls for group voting. This feature has complex background logic and is highly interactive, integrated with the socket server for real-time updates. | Completed |
| **Document Drawer** | Supports various file types (PDF, images) with thumbnail generation, preview capabilities, and improved UI layout. | Completed |
| **Interactive Map** | Google Maps API integration with place search, route planning, waypoint support, static map generation, and location saving. | Completed |
| **Gallery** | Image upload/storage, autoplay carousel previews, real-time photo sharing. | Completed |
| **Secure Authentication System** | JWT-based authentication with refresh tokens, password hashing (bcrypt.js), session management, and secure API endpoints. | Completed |
| **Widget Drawer \+ Dashboard Customization** | Widget resizing, drag-and-drop rearrangement, widget drawer system, and persistent layout settings across user sessions. | In-development |
| **Trip Recommendations** | Users can get recommendations based on popular travel destinations and if they have pre-existing active or previous trips, the recommendation will take this information into account. Users are able to access this feature on the “Your Trips” page when adding a new trip. | Not started |
| **Activity recommendations** | Users can press "Get Recommendations" in the itinerary widget and receive focused suggestions based on the activities they are currently planning for the trip. They can then press the "Add Activity" button, choose a time, and add the suggested activity to their itinerary. | Not started  |
| **Integrated widgets** | Connect widgets together for a more integrated and cohesive experience. This would entail creating a log of the different events that occur throughout the application as well as other integrations between widgets (e.g. Activities in Itineraries can have a cost associated with it). | Not started |

### XSS Security Assessment

TripFinity, by its nature, contains numerous text input vectors across the platform, ranging from the chatbox to document codes to user profile information. The most notable of these are trip names, as they are currently displayed without user interaction, meaning any vulnerability could lead to zero-click exploits. However, this does not diminish the importance of other XSS attack vectors, including potentially dangerous usernames.

##### Testing Methodology

Two methods were used to test each input:

* HTML Injection Testing: Attempted to embed HTML iframe objects into components by submitting them to the server  
* JavaScript Execution Testing: Submitted JavaScript code to determine if it would execute when loaded by another user  
* Packet Manipulation: Manual packet editing to test server response to malformed data (e.g editing the start date of the "add trip" packet to contain JavaScript code)

#### Inputs Tested

Authentication System:

* Usernames  
* First and Last Names  
* Email, Password

Trip Management Dashboard:

* Trip names and descriptions  
* Trip dates and added users

Document Management System:

* Code names and values  
* Document names and filenames

Interactive Map Features:

* Route names and descriptions  
* Starting points, waypoints, and endpoints

Itinerary:

* Activity Title & Notes

Chat:

* Messages, Polls, Poll options

Gallery:

* Image Filename  
* Non-image filename

Budget Management:

* Payment logs  
* Group expense entries

#### **Security Assessment Results**

##### XSS Protection Success

Results showed that no JavaScript was executed and no HTML elements were embedded on either the attacker's or victim's side. This is likely due to React's automatic escaping of variables present in the JSX. As such, we can conclude that there is no immediately obvious way to attack other users from within the application.

##### Server-Side Validation Concerns

However, there was a notable issue: the server did not block many of the malicious attempts, even though some input fields have no legitimate reason to allow the types of input being provided. One key example is in the trip duration fields where illegal data could be injected without server-side blocking. Another issue that arose from this was that the itinerary became completely broken, as it did not have a valid range of dates to use.

##### Recommended Security Improvements

Moving forward, proper user input validation needs to be implemented on all server endpoints, both socket and API-based. This would provide a first line of defense against XSS attacks that might affect users if a feature ever becomes compromised and vulnerable.

##### Security Enhancements Implemented

Enhanced Authentication Architecture: To protect against XSS attacks on client access tokens, the authentication system has been redesigned to use shorter-lived access tokens and HTTP-only cookies containing refresh tokens to obtain new access tokens. This provides strong resistance against account theft via XSS attacks.

##### Key Security Improvements

* Refresh token system with HTTP-only cookies  
* Shorter-lived access tokens to reduce vulnerability windows  
* Enhanced protection against session hijacking  
* Improved resistance to XSS-based account compromise

### **M4 highlights**

##### Dashboard Customization

* We now support comprehensive dashboard customization with an intuitive widget drawer system for hiding and re-adding widgets. This represents a significant evolution from M3's toggle button approach. While M3 featured widgets in fixed locations, users can now drag to resize and rearrange components to create fully personalized layouts that suit their workflow preferences.

##### Improved Document Management

* PDF Upload Support: Full PDF document upload with thumbnail generation  
* Document Previews: Previews for all supported file types  
* Improved Organization: Better file UI layout by making all all the documents fixed size

##### Widget Preview

* We also added previews for each widget instead of having the gradient with the widget name. The previews now give user insights into each widget,   
* We have replaced generic gradient placeholders with previews for each widget. These previews provide users with meaningful insights into each widget's current state. For example:  
  * Budget Preview: Displays current debt amounts and payment status at a glance  
  * Itinerary Preview: Shows activities for the current day of the trip with upcoming events  
  * Gallery Preview: Features an automatic photo carousel that smoothly cycles through user-uploaded images

##### AI-Powered Assistant

* We now feature an intelligent AI chatbot with complete trip context awareness. Users can directly engage with the assistant and ask questions about their specific trip without needing to provide background information. The chatbot maintains chat history for continuous, threaded conversations. Currently, chat history is session-based and clears when exiting the chatbot interface.

##### Itinerary Enhancements

* More intuitive user interface with proper end date support and improved activity management

##### Custom Cost Splitting

* Users can now specify unequal expense distributions with precise control over individual amounts

##### Trip Organization

* Automatic organization into "Active," "Previous," and "All" trips based on current dates relative to trip dates

##### Security & Authentication Enhancements

* Refresh Token Architecture: More secure authentication that is not as vulnerable to XSS by using http-only cookie to refresh short-lived access tokens  
* Enhanced Input Validation: Stricter server-side validation for user credentials  
* XSS Protection: Performed thorough security testing, leading to vulnerability identification and mitigation systems implemented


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
