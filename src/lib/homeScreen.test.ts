import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const manifest = (name: string) => JSON.parse(readFileSync(resolve(process.cwd(), "public", name), "utf8"));

describe("phone home-screen launch destinations", () => {
  it("opens the customer app at the Deliverr homepage", () => {
    const app = manifest("manifest.webmanifest");
    expect(app.start_url).toBe("/");
    expect(app.id).toBe("/");
    expect(app.display).toBe("standalone");
  });
  it("opens the separate driver app at the driver sign-in page", () => {
    const driver = manifest("driver-manifest.webmanifest");
    expect(driver.start_url).toBe("/driver");
    expect(driver.scope).toBe("/driver");
    expect(driver.id).not.toBe(manifest("manifest.webmanifest").id);
    expect(driver.display).toBe("standalone");
  });
});