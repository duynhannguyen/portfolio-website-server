import { transporter } from "../services/nodemailer.config.js";

const contactForm = async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(401).json({ message: "missing data" });
  }

  const emailBody = {
    to: "duynhannguyenn@gmail.com",
    subject: `${name} <${email}> has send for you a message`,
    text: `email: ${email}, message: ${message}  `,
  };

  try {
    await transporter.sendMail(emailBody);
    res.status(200).json({
      message: "Send Mail successfully",
    });
  } catch (error) {
    console.error("sendMailError", error.message);
    res.status(500).json({
      message: "Send email fail",
    });
  }
};

const contact = {
  contactForm,
};

export default contact;
