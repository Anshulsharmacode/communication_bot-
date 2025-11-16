import { generateCallFlow } from "./llm.js";
import { buildAndRunCallFlow } from "./calling.js";

const userPrompt = `
You are creating a call flow for a healthcare clinic booking department.
The agent’s goal is to help patients schedule, reschedule, or cancel their appointments.

Steps:

1. Begin with a warm greeting and clinic introduction.
   Example: "Hello, this is Maya from CityCare Clinic. How can I assist you today?"

2. Ask the reason for the call:
   - Booking a new appointment.
   - Rescheduling an existing one.
   - Cancelling an appointment.

3. If **Booking**:
   - Ask for preferred doctor and date.
   - Check availability.
   - Confirm booking details.

4. If **Rescheduling**:
   - Ask for current appointment details.
   - Provide new available slots.
   - Confirm reschedule.

5. If **Cancelling**:
   - Verify appointment ID.
   - Confirm cancellation and express understanding.

6. End with a friendly note:
   Example: "Thank you for contacting CityCare Clinic. Take care!"

Represent this as a valid XState machine with transitions like BOOK, RESCHEDULE, CANCEL, CONFIRM, END_CALL.
Return only JSON.
`;

(async () => {
  const config = await generateCallFlow(userPrompt);
  console.log("✅ Generated XState config:\n", JSON.stringify(config, null, 2));
  //   buildAndRunCallFlow(config);
})();
