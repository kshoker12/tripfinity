import { expect } from 'chai';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Trip from '../../src/models/Trip';
import 'mocha';

describe('Trip Model', () => {
  let mongoServer: MongoMemoryServer;

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
  });

  after(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it('should create a new trip with default photo value', async () => {
    const tripData = {
      name: 'Trip with Default Photo',
      startDate: '2025-08-01',
      endDate: '2025-08-10',
      description: 'Testing default photo value',
      members: []
    };

    const trip = await Trip.create(tripData);
    
    expect(trip).to.have.property('name', 'Trip with Default Photo');
    expect(trip).to.have.property('startDate', '2025-08-01');
    expect(trip).to.have.property('endDate', '2025-08-10');
    expect(trip).to.have.property('description', 'Testing default photo value');
    expect(trip).to.have.property('photo', null);
    expect(trip.members).to.be.an('array').that.is.empty;
    
    // Cleanup
    await trip.deleteOne();
  });

  it('should create a trip with a custom photo', async () => {
    const tripData = {
      name: 'Trip with Custom Photo',
      startDate: '2025-09-01',
      endDate: '2025-09-10',
      description: 'Testing custom photo',
      members: [],
      photo: 'https://example.com/custom-photo.jpg'
    };

    const trip = await Trip.create(tripData);
    
    expect(trip).to.have.property('name', 'Trip with Custom Photo');
    expect(trip).to.have.property('photo', 'https://example.com/custom-photo.jpg');
    
    await trip.deleteOne();
  });

  it('should use the default empty array for members', async () => {
    const trip = new Trip({
      name: 'Testing Defaults',
      startDate: '2025-10-01',
      endDate: '2025-10-10',
      description: 'Testing default members'
    });
    
    expect(trip).to.have.property('members');
    expect(trip.members).to.be.an('array').that.is.empty;
  });
});
