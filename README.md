# TripFinity

## Trip planning made simple

**Team Name:** Team 23  
**Group Members:** Roman Sinkus, Nariman Tavakoli, Karandeep Shoker, Billy Li, Dylan Medjnoun

---

## Description

TripFinity is a group-focused trip planning app built to take the stress out of organizing travel. Whether you’re heading out with close friends or putting together a big group adventure, TripFinity keeps everything in one place. You can create trips, add activities, upload travel docs, chat with your group, and manage shared expenses - all from a simple, easy-to-use dashboard.
The modular widget design in the dashboard is what makes TripFinity unique and provides users with a central application for all their trip planning needs. Each feature such as itineraries, chat, gallery, budget, and more is its own building block on the dashboard. You can toggle them on or off depending on what your trip needs, keeping things clean and customizable.
Looking ahead, we’re planning some exciting additions. These include smart AI tools to suggest future trips, a public trip feed for exploring shared experiences, and a helpful chatbot that can guide you through planning just by chatting with you.

---

## Milestones

### Milestone 1 (M1)

**Focus:** UI Structure and Feature Prototyping

For our first milestone, we laid the groundwork for TripFinity. Our focus was on setting up the visual structure and user interface, getting the dashboard and main features in place so the app is ready for deeper functionality later.

**Here’s what we’ve built so far:**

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

---

### Running the App

To build and run the TripFinity front-end using Docker using the following commands:
```bash
docker run -it -p 3000:3000 tripfinity-frontend:1.0
docker build -t tripfinity-frontend:1.0 .
