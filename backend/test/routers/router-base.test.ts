import { expect } from "chai";
import express from "express";
import request from "supertest";
import Router from "../../src/routers/Router";
import { StatusCodes } from "http-status-codes";
import sinon from "sinon";
import 'mocha';

class TestRouter extends Router {
  constructor(app: express.Router, path: string) {
    super(app, path);
    
    // Handlers for all HTTP methods to test both sync and async variants
    this.getSync("/sync", this.syncHandler);
    this.getAsync("/async", this.asyncHandler);
    this.postSync("/sync", this.syncHandler);
    this.postAsync("/async", this.asyncHandler);
    this.putSync("/sync", this.syncHandler);
    this.putAsync("/async", this.asyncHandler);
    this.patchSync("/sync", this.syncHandler);
    this.patchAsync("/async", this.asyncHandler);
    this.deleteSync("/sync", this.syncHandler);
    this.deleteAsync("/async", this.asyncHandler);
  }

  // Test child router to test addSubrouter and removeSubrouter
  public addTestChildRouter() {
    const childRouter = new TestChildRouter(this, "/child");
    this.addSubrouter("child", childRouter);
    return childRouter;
  }

  private syncHandler(req: express.Request, res: express.Response, next: express.NextFunction) {
    res.status(StatusCodes.OK).json({ method: req.method, type: "sync" });
  }

  private async asyncHandler(req: express.Request, res: express.Response, next: express.NextFunction) {
    await new Promise(resolve => setTimeout(resolve, 10));
    res.status(StatusCodes.OK).json({ method: req.method, type: "async" });
  }
}

// Child router
class TestChildRouter extends Router {
  constructor(parent: Router, path: string) {
    super(parent, path);
    this.getSync("/test", this.testHandler);
  }

  private testHandler(req: express.Request, res: express.Response, next: express.NextFunction) {
    res.status(StatusCodes.OK).json({ message: "Child router works" });
  }
}

describe("Router Base Class", function() {
  let app: express.Application;
  let router: TestRouter;
  
  before(() => {
    app = express();
    app.use(express.json());
    
    // test router
    router = new TestRouter(app, "/test");
  });
  
  describe("HTTP Methods", () => {
    it("should handle GET requests with sync handler", async () => {
      const response = await request(app)
        .get("/test/sync")
        .expect(StatusCodes.OK);
      
      expect(response.body).to.deep.equal({ method: "GET", type: "sync" });
    });
    
    it("should handle GET requests with async handler", async () => {
      const response = await request(app)
        .get("/test/async")
        .expect(StatusCodes.OK);
      
      expect(response.body).to.deep.equal({ method: "GET", type: "async" });
    });
    
    it("should handle POST requests with sync handler", async () => {
      const response = await request(app)
        .post("/test/sync")
        .expect(StatusCodes.OK);
      
      expect(response.body).to.deep.equal({ method: "POST", type: "sync" });
    });
    
    it("should handle POST requests with async handler", async () => {
      const response = await request(app)
        .post("/test/async")
        .expect(StatusCodes.OK);
      
      expect(response.body).to.deep.equal({ method: "POST", type: "async" });
    });
    
    it("should handle PUT requests with sync handler", async () => {
      const response = await request(app)
        .put("/test/sync")
        .expect(StatusCodes.OK);
      
      expect(response.body).to.deep.equal({ method: "PUT", type: "sync" });
    });
    
    it("should handle PUT requests with async handler", async () => {
      const response = await request(app)
        .put("/test/async")
        .expect(StatusCodes.OK);
      
      expect(response.body).to.deep.equal({ method: "PUT", type: "async" });
    });
    
    it("should handle PATCH requests with sync handler", async () => {
      const response = await request(app)
        .patch("/test/sync")
        .expect(StatusCodes.OK);
      
      expect(response.body).to.deep.equal({ method: "PATCH", type: "sync" });
    });
    
    it("should handle PATCH requests with async handler", async () => {
      const response = await request(app)
        .patch("/test/async")
        .expect(StatusCodes.OK);
      
      expect(response.body).to.deep.equal({ method: "PATCH", type: "async" });
    });
    
    it("should handle DELETE requests with sync handler", async () => {
      const response = await request(app)
        .delete("/test/sync")
        .expect(StatusCodes.OK);
      
      expect(response.body).to.deep.equal({ method: "DELETE", type: "sync" });
    });
    
    it("should handle DELETE requests with async handler", async () => {
      const response = await request(app)
        .delete("/test/async")
        .expect(StatusCodes.OK);
      
      expect(response.body).to.deep.equal({ method: "DELETE", type: "async" });
    });
  });
  
//   describe("Subrouter Management", () => {
//     it("should add and use a child router", async () => {
//       const childRouter = router.addTestChildRouter();
      
//       const response = await request(app)
//         .get("/test/child/test")
//         .expect(StatusCodes.OK);
      
//       expect(response.body).to.deep.equal({ message: "Child router works" });
//     });
    
//     it("should remove a child router", async () => {
//       const childRouter = router.addTestChildRouter();
      
//       await request(app)
//         .get("/test/child/test")
//         .expect(StatusCodes.OK);
      
//       router.removeSubrouter("child");
      
//       await request(app)
//         .get("/test/child/test")
//         .expect(StatusCodes.NOT_FOUND);
//     });
//   });
  
  describe("Error Handling", () => {
    it("should handle errors in async handlers", async () => {
      const errorApp = express();
      
      const errorHandler = sinon.spy((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: err.message });
      });
      
      class ErrorRouter extends Router {
        constructor(app: express.Router, path: string) {
          super(app, path);
          this.getAsync("/error", this.errorHandler);
        }
        
        private async errorHandler(req: express.Request, res: express.Response, next: express.NextFunction) {
          throw new Error("Test error");
        }
      }
      
      const errorRouter = new ErrorRouter(errorApp, "/error");
      errorApp.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: err.message });
      });
      
      const response = await request(errorApp)
        .get("/error/error")
        .expect(StatusCodes.INTERNAL_SERVER_ERROR);
      
      expect(response.body).to.deep.equal({ error: "Test error" });
    });
  });
});
