Week 6

1. Explain what happens from clicking Place order until the new order appears on Orders page.
i. When I click Place order, the handleSubmit() function in CheckoutForm.jsx runs.
   It validates the customer's name, mahallah and pickup time.
ii. If the information is valid, it calls onPlaceOrder(values).
iii. In CartPage.jsx, the handlePlaceOrder() function receives the details and calls placeOrder(details).
iv. The placeOrder() function in CartProvider.jsx creates a new order document in Firestore using writeBatch().
   It saves the customer details, cart items, quantities and total price. It also deletes the items from the cart.
v. batch.commit() saves these changes to Firestore.
vi. After the order is successfully saved, navigate('/orders') takes the customer to the Orders page.
vi. The onSnapshot() listener in CartProvider.jsx detects the new order and updates the orders state.
vii. Finally, OrdersPage.jsx displays the new order using orders.map().

Why don't I call setOrders myself?
I don't need to manually call setOrders after placing an order because Firestore's onSnapshot() automatically listens 
for changes in the orders collection. When a new order is added, the listener updates the state automatically, 
and React refreshes the Orders page.


2. Why is orders a top-level collection, and why does each order copy vendorName and each item's name and price
   instead of storing only IDs?
A top-level orders collection makes it easier to retrieve and manage all orders independently from user documents.
It is also useful for administrators because they can access and manage orders from different customers.

Each order copies vendorName, item names and prices because these details should remain unchanged 
even if the vendor later changes its name, menu items or prices. This preserves the original order information 
and makes it easier to display order history without retrieving the original vendor and menu documents.


3. Your personal feature: which Firestore path and fields hold its data, and which line of your code reads it?
My personal feature is the Order Note Feature.

The notes are stored in Firestore in two places:
- Cart: users/{uid}/cart/{itemId}
- Orders: users/{uid}/orders/{orderId}
The note is stored in the item.note field. When an order is placed, it is copied into lines[].item.note.

In OrdersPage.jsx, this line reads and displays the note:
{line.item.note && <p className="item-note-display">Note: {line.item.note}</p>}

The Firestore listener that retrieves the orders is in CartProvider.jsx:
setOrders(snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })))

This uses onSnapshot() to receive updated order documents from Firestore automatically.


Week 7
1. Copy one rule from your firestore.rules (the order or the 
menu rule) and explain it line by line: who is allowed, and which condition stops everyone else.
- 

2. For users, vendors, menu and orders: who can read and who 
can write each one, according to your rules?
- 

3. Why is hiding the vendor buttons in React not enough to stop a student changing a menu price? What actually stops it?
- 


Week 8
1. List your tests (at least 3). For each: what it checks, and what bug it would catch.
- 

2. Your deployment: the steps you ran, your live URL, and one
problem you hit (e.g. 404 on refresh) with its fix.
- 

3. One decision from Weeks 5–8 you would make differently now,
and why.
- 