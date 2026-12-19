## Week 6
1. Explain, step by step, what happens from the moment you click Place order until the new order appears on your Orders page.
Name the functions in your own code that run, and say why you
never call setOrders yourself.
- First, I click Place Order on the Checkout page.
Then, The handleSubmit() function in CheckoutForm.jsx gets the customer's details, such as name, Mahallah and pickup time.
And then, It calls placeOrders() in orders.js to save the order to Firestore.
After that, Firestore stores the new order in the orders collection.
Then, The cart is cleared after the order is successfully placed.
And then, On the Orders page, subscribeToOrders() uses onSnapshot() to listen for changes in Firestore.
After that, When a new order is added, the Orders page automatically displays it.

- I never call setOrders() myself because onSnapshot() automatically detects changes in Firestore and updates the displayed orders.


2. Why is orders a top-level collection, and why does each order copy vendorName and each item’s name and price instead of
storing only IDs?
- The orders collection is at the top level because orders need to be accessed and managed separately from other collections.

- We copy vendorName, item names and prices into each order because these details should remain the same even if the vendor later changes their name or updates their menu prices.

- This also makes it easier to display past orders without searching for the original menu items again.


3. Your personal feature: which Firestore path and fields hold its data, and which line of your code reads it? Paste that line.
- My personal feature is the Order Note Feature. Customers can add special instructions or notes to their menu items before adding them to the cart.

- Firestore path: orders/{orderId}
- Field: items[].note
- Purpose: Stores the customer's note together with the ordered item.

- The code that reads and displays the note (which is in OrdersPage.jsx) is:
{it.note?.trim() && (
  <span className="order-note">
    {' '}— Note: {it.note}
  </span>
)}


Week 7
1. Copy one rule from your firestore.rules (the order or the 
menu rule) and explain it line by line: who is allowed, and which condition stops everyone else.
- Menu rule
match /menu/{itemId} {

  allow read: if true;

  allow write: if isAdmin()
    || (
      signedIn()
      && vendorOwner(vendorId) == request.auth.uid
    );
}
Explanation:
- match /menu/{itemId} – This rule applies to menu items belonging to a vendor.
- allow read: if true; – Everyone can view the menu, including students and visitors.
- allow write: – Controls who can add, edit or delete menu items.
- isAdmin() – Allows the admin to manage menu items.
- signedIn() – Checks whether the user is logged in.
- vendorOwner(vendorId) == request.auth.uid – Checks whether the logged-in user is the owner of that vendor.
- || – Means OR. The user only needs to meet one of the conditions.

- What stops everyone else?
 Only the admin or the correct vendor owner can change menu items. Other users, including students, cannot change them.


2. For users, vendors, menu and orders: who can read and who 
can write each one, according to your rules?
- 
Collection	| Who can read?	| Who can write?
Users	| The account owner and admin. |	Users can create their own student account and update their own details. Admin can create, update and delete user documents.
Vendors	| Everyone can read approved vendors. | Admin and the vendor owner can also read their vendor documents.	Admin can create, update and delete vendors. Vendor owners can create and update their own vendor details, but cannot delete them.
Menu	| Everyone can read menu items.	| Only the vendor owner and admin can add, update or delete menu items.
Orders | The student who placed the order, the related vendor owner and admin.	| Students can create their own orders, change pickup time or cancel their own orders while the status is Received. Vendor owners can update the order status.

3. Why is hiding the vendor buttons in React not enough to stop a student changing a menu price? What actually stops it?
- Hiding vendor buttons in React only prevents students from seeing or clicking those buttons. It does not protect the actual database.

- A student could still try to change a menu price by sending a request directly to Firebase.

- Firestore Security Rules are what actually prevent this. They check the user's identity and permissions before allowing changes to the database.


Week 8
1. List your tests (at least 3). For each: what it checks, and what bug it would catch.
- 
Test	| What it checks	| What bug it would catch
Invalid page	| Open a page that does not exist, such as /nothing.	| The app failing to shows "Page not found
That page does not exist. Go to the home page".
Place an order	| Place an order and check whether it appears on the Orders page and the cart is cleared.	| The order not being saved, not appearing on the Orders page, or items remaining in the cart.
Add Note feature	| Add a note to a menu item, place the order and check whether the note appears on the Orders page. |	The note disappearing before it is saved or displayed.

2. Your deployment: the steps you ran, your live URL, and one
problem you hit (e.g. 404 on refresh) with its fix.
- steps: 
firebase login
firebase init hosting
firebase deploy

- live URL: https://campuseats-2418547.web.app/

- problem and how I fix: At first, I do not know where is the live URL and I ask to AI how to find it, so the chatGPT tolde me to go to Firebase>hosting and then I see that I do not run firebase deploy yet.

3. One decision from Weeks 5–8 you would make differently now,
and why. 
- I would make a different decision by starting Week 6, Week 7 and Week 8 tasks on time instead of giving up after encountering errors in Week 5. I realised that avoiding the problems only caused more work to pile up. If I had continued working on each week earlier, I would have had more time to solve errors, complete the tasks step by step and avoid feeling overwhelmed by the workload.