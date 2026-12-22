import { afterEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import contact from "../controller/contact.controller.js";
import { transporter } from "../services/nodemailer.config.js";

const body = { name: "Ann", email: "ann@example.com", message: "Hello" };

const createResponse = () => ({
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(data) {
    this.data = data;
    return this;
  },
});

afterEach(() => mock.restoreAll());

test("answers 200 only after the mail is sent", async () => {
  let finishSend;
  mock.method(transporter, "sendMail", () => new Promise((resolve) => {
    finishSend = resolve;
  }));
  const res = createResponse();

  const pending = contact.contactForm({ body }, res);
  assert.equal(res.statusCode, undefined);

  finishSend({});
  await pending;
  assert.equal(res.statusCode, 200);
});

test("answers 500 when the mail is not sent", async () => {
  mock.method(transporter, "sendMail", () => Promise.reject(new Error("timeout")));
  mock.method(console, "error", () => {});
  const res = createResponse();

  await contact.contactForm({ body }, res);
  assert.equal(res.statusCode, 500);
});

test("answers 401 and sends nothing when a field is missing", async () => {
  const send = mock.method(transporter, "sendMail", () => Promise.resolve({}));
  const res = createResponse();

  await contact.contactForm({ body: { ...body, email: "" } }, res);
  assert.equal(res.statusCode, 401);
  assert.equal(send.mock.callCount(), 0);
});
