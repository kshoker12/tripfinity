## Seeding DB with prefilled values
1. Create Json file with prefilled values in /backend/data/<collection>.json
```Javascript
[
    {"firstname":"Karn","lastname":"Shoker","email":"kshoker1@student.ubc.ca","password":"TripFinity","trips":[]},
    {"firstname":"Roman","lastname":"Sinkus","email":"roman.sinkus@student.ubc.ca","password":"TripFinity","trips":[]},
    {"firstname":"Nariman","lastname":"T","email":"nariman.t@student.ubc.ca","password":"TripFinity","trips":[]},
    {"firstname":"Dylan","lastname":"Med","email":"dylan@student.ubc.ca","password":"TripFinity","trips":[]},
    {"firstname":"Billy","lastname":"Li","email":"billy.li@student.ubc.ca","password":"TripFinity","trips":[]}
]
```

2. Create function in /backend/scripts/insertHelper.js. Below is example of users
```Javascript
const fs       = require('fs');
const path     = require('path');
const User     = require('../src/models/User');

export async function insertUsers() {
    await User.deleteMany({});
    console.log('🗑️  Cleared users collection');

    const raw   = fs.readFileSync(path.join(__dirname, '../data/users.json'), 'utf-8');
    const users = JSON.parse(raw);

    const inserted = await User.insertMany(users);
    console.log(`✅ Inserted ${inserted.length} users`);
}
```

3. Run npm run seed in /backend

## Docker
I extended docker file to include mongo and backend 

1. Run and Build using docker-compose up --build

## Sockets - Backend
1. Create Model - Example below
- /backend/src/models/<ModelName>
```javascript
// src/models/User.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    firstname: {
      type: String,
      required: true,
      trim: true,
    },
    lastname: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    trips: [
      {
        type: String,
        required: false
      },
    ],
  },
  {
    timestamps: true, // adds createdAt & updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);


// Create a soft “id” field from Mongo’s _id
userSchema.virtual("id").get(function () {
  return this._id.toHexString();
});

module.exports = mongoose.model("User", userSchema);
```

2. Create router + controller for widget - Example below
- /backend/src/routes/<RouteName>
```javascript
const express = require("express");

module.exports = (io) => {
  const router = express.Router();
  const userController = require("../controllers/userController")(io);

  // List users
  router.get("/", userController.getAllUsers);

  // Create a new user
  router.post("/", userController.createUser);

  return router;
};
```

- /backend/src/controller/<ControllerName>
```javascript
// src/controllers/userController.js
module.exports = (io) => {
  const User = require("../models/User");

  // GET /api/users
  async function getAllUsers(req, res) {
    try {
      const users = await User.find().select(
        "id firstname lastname email trips createdAt updatedAt",
      );
      res.json(users);
    } catch (err) {
      console.error("Error fetching users:", err);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  }

  // POST /api/users
  async function createUser(req, res) {
    try {
      const { firstname, lastname, email, password, trips = [] } = req.body;
      const newUser = new User({ firstname, lastname, email, password, trips });
      const saved = await newUser.save();
      const userObj = saved.toJSON();
  
      // Broadcast into the room for each trip this user belongs to:
      for (const tripId of trips) {
        console.log(`📣 emitting user:added to room ${tripId}`, userObj);
        io.to(tripId).emit('user:added', userObj);
      }
  
      res.status(201).json(userObj);
    } catch (err) {
      console.error('Error creating user:', err);
      res.status(500).json({ error: 'Failed to create user' });
    }
  }

  return { getAllUsers, createUser };
};
```

- To pass an emit event to all clients, call
```javascript
io.to(tripId).emit('eventName', returnVal)
```
- eventName is the event which clients will be listening for
- returnVal is the payload of data which will be returned to clients listening. 
- TripId is important so all socket endpoints should ideally take in tripId 

3. Register to app.js - Example below
```javascript
  const userRoutesFactory = require('./routes/userRoutes');

  // Inside createApp function, 
  app.use('/api/users', userRoutesFactory(io));
```
- Note that routes which don't require sockets such as endpoints for non-dashboard page, io doesn't need to be passed as argument and can be treated as normal express route. 
- io being passed, allows you to use io.to(tripId).emit(...) which will pass emit event to clients. 

## Socket - Frontend
1. Register events in the listenerMiddleware in /frontend/app/store/listenerMiddleware for any event you want the clients to be listening for - Example below
```javascript
// And listen for new users added in this trip
socket.on('user:added', (newUser) => {
    listenerApi.dispatch(userAdded(newUser));
});
```
- This should be added at the end of the effect function. 
- Note that user:added is the convention im using to refer to the event name which client is listening to and then in the server, if I call io.to(tripId).emit('user:added', newUser), then the client will receive the newUser inside this listener middleware and you can call dispatch to pass this data into your slice to get latest data or what not. 

## Redux Thunks
Calling server using redux thunks - This step doesn't have anything particularly special for sockets but just general redux thunks usage. 

1. Define a api call within /frontend/app/api/<file> - There is a specific file for each widget
```javascript
export async function createUserApi(user: any) {
    const res = await fetch(`${BASE_URI}/users`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(user),
    });
    return res.json();
  }
```

2. Inside your slice, add a thunk. Here is a template below
```javascript
export const actionName = createAsyncThunk<returnType, inputType>>(
  'app/createUser',
  async (newUser, { rejectWithValue, dispatch, getStore }) => {
    try {
      const data = await createUserApi(newUser);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);
```
- Can access data in any slice by 
```javascript
const { app } = getStore();
app.users 
```
- Can make additional dispatch calls within thunk as well
```javascript
dispatch(funcCall());
```

- rejectWithValue is any data you want to pass on error. See above

- Can call the above thunk using 
```javascript
dispatch(actionName(param));
// Can optionally await dispatch(actionName(param)) as well sync its async
```

3. Once thunk returns value or rejects, it can be processed in extraReducer as follows where you can directly modify your state
```javascript
const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setActiveUser(state, action: PayloadAction<number>) {
      state.activeUser = action.payload;
    },
    setTrip(state, action: PayloadAction<Trip>) {
      state.trip = action.payload;
    },
    userAdded(state, action: PayloadAction<User>) {
      state.users.push(action.payload);
    },
  },
  extraReducers: builder => {
    // Here 
    builder
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.users = action.payload; // this is whatever was returned from thunk in success case
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        // on error when rejectWithValue is called for error handling
      })
      .addCase(fetchUsers.pending, (state) => {
        // Optionally display spinner or whatever while loading
      })
  },
});
```