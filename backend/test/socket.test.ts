import { assert } from "chai";

describe("test suite 2 from a different test file", function() {

    it("a different test", () => {
        assert.fail("also failed");
    });

});