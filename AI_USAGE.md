## Week 8
**Tools used:** ChatGPT, VS Code, Firebase Console.

**What I asked:** I used ChatGPT to help implement an optional Add Note feature for menu items 
and troubleshoot problems when placing orders through Firebase Firestore. I also asked for help
understanding Firestore security rules and missing vendor information.

**What I kept or changed:** I kept the optional note input on the vendor menu only. 
I removed note editing from the cart and checkout pages while keeping each item's note 
in the cart data and saving it with the order in Firestore. I also updated the menu data
to include vendor information such as `vendorId`, `vendorName`, and `vendorOwnerUid`
so orders could be associated with the correct vendor.

**One thing the AI got wrong:** The AI initially focused on the missing `vendorId` 
as the cause of the order submission error. Although adding the vendor information fixed 
the undefined-field problem, order submission still failed because of a separate Firestore permission issue.
This showed that AI suggestions still need to be tested against the actual database and security rules.
