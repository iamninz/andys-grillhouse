import mailchimp from "@mailchimp/mailchimp_marketing";

// Configure Mailchimp client
function configureMailchimp() {
  const apiKey = process.env.MAILCHIMP_API_KEY;
  const serverPrefix = process.env.MAILCHIMP_SERVER_PREFIX;

  if (!apiKey || !serverPrefix) {
    console.warn("Mailchimp credentials not configured. Skipping Mailchimp integration.");
    return null;
  }

  mailchimp.setConfig({
    apiKey,
    server: serverPrefix,
  });

  return mailchimp;
}

// Add subscriber to Mailchimp list
export async function addSubscriberToMailchimp(
  email: string,
  firstName: string,
  lastName: string = "",
  phone: string = ""
): Promise<boolean> {
  try {
    const client = configureMailchimp();
    
    if (!client) {
      console.log("Mailchimp not configured, skipping subscriber addition");
      return false;
    }

    const listId = process.env.MAILCHIMP_LIST_ID;
    
    if (!listId) {
      console.warn("MAILCHIMP_LIST_ID not configured. Skipping subscriber addition.");
      return false;
    }

    // Prepare merge fields
    const mergeFields: any = {
      FNAME: firstName,
    };

    if (lastName) {
      mergeFields.LNAME = lastName;
    }

    if (phone) {
      mergeFields.PHONE = phone;
    }

    // Add subscriber to list
    const response = await client.lists.addListMember(listId, {
      email_address: email,
      status: "subscribed", // Use "pending" for double opt-in
      merge_fields: mergeFields,
    });

    console.log("Successfully added subscriber to Mailchimp:", email);
    return true;
  } catch (error: any) {
    // Handle "Member Exists" error gracefully
    if (error.status === 400 && error.response?.body?.title === "Member Exists") {
      console.log("Subscriber already exists in Mailchimp:", email);
      
      // Optionally update existing subscriber
      try {
        await updateMailchimpSubscriber(email, firstName, lastName, phone);
        return true;
      } catch (updateError) {
        console.error("Error updating existing Mailchimp subscriber:", updateError);
        return false;
      }
    }
    
    console.error("Error adding subscriber to Mailchimp:", error);
    return false;
  }
}

// Update existing subscriber
async function updateMailchimpSubscriber(
  email: string,
  firstName: string,
  lastName: string = "",
  phone: string = ""
): Promise<void> {
  const client = configureMailchimp();
  
  if (!client) {
    return;
  }

  const listId = process.env.MAILCHIMP_LIST_ID;
  
  if (!listId) {
    return;
  }

  // Calculate subscriber hash (MD5 of lowercase email)
  const crypto = await import("crypto");
  const subscriberHash = crypto
    .createHash("md5")
    .update(email.toLowerCase())
    .digest("hex");

  // Prepare merge fields
  const mergeFields: any = {
    FNAME: firstName,
  };

  if (lastName) {
    mergeFields.LNAME = lastName;
  }

  if (phone) {
    mergeFields.PHONE = phone;
  }

  // Update subscriber
  await client.lists.updateListMember(listId, subscriberHash, {
    merge_fields: mergeFields,
  });

  console.log("Successfully updated subscriber in Mailchimp:", email);
}
