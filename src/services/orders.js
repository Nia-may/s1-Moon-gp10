import { collection, doc, onSnapshot, query, where, serverTimestamp, writeBatch, updateDoc} 
from 'firebase/firestore'
import { db } from '../firebase.js'
//Feature: Promotions — 2418784
import { findPromo } from '../features/promotions/promoService.js'
import { calculateDiscount } from '../features/promotions/promoUtils.js'
 
export const STATUSES=['Received', 'Preparing', 'Ready', 'Collected']

// One order per vendor in the cart, all in a single batch.
//async: can perform asynchronous operations. (await), also can return promise
export async function placeOrders(user, cart, details, promos = {}) {
  const byVendor = new Map()

  for (const line of cart) {
    const lines = byVendor.get(line.item.vendorId) ?? []

    byVendor.set(line.item.vendorId, [...lines, line])
  }

  const batch = writeBatch(db)

  for (const [vendorId, lines] of byVendor) {
    const ref = doc(collection(db, 'orders'))

    const subtotal = Math.round(
      lines.reduce(
        (sum, { item, qty }) => sum + item.price * qty,
        0
      ) * 100
    ) / 100

    let promo = null

    // Revalidate the promotion before placing the order.
    if (promos[vendorId]) {
      if (!navigator.onLine) {
        throw new Error(
          'Internet connection is required for promotional orders.'
        )
      }

      promo = await findPromo(
        vendorId,
        promos[vendorId].code
      )

      if (!promo) {
        throw new Error(
          'Promotion is no longer available. Remove it and try again.'
        )
      }

      if (
        promo.discountPercent !==
        promos[vendorId].discountPercent
      ) {
        throw new Error(
          'Promotion has changed. Please apply the code again.'
        )
      }
    }

    const discount = calculateDiscount(subtotal, promo)

    const total = Math.round(
      Math.max(0, subtotal - discount) * 100
    ) / 100

    batch.set(ref, {
      studentUid: user.uid,
      studentName: details.name,
      mahallah: details.mahallah,
      pickupTime: details.pickupTime,

      vendorId,
      vendorName: lines[0].item.vendorName,

      items: lines.map(({ item, qty }) => ({
        itemId: item.id,
        name: item.name,
        price: item.price,
        qty,
      })),

      // Promotion details
      subtotal,
      promoId: promo?.id ?? null,
      promoCode: promo?.code ?? null,
      discountPercent: promo?.discountPercent ?? 0,
      discount,
      total,

      status: 'Received',
      createdAt: serverTimestamp(),
      vendorOwnerUid: lines[0].item.vendorOwnerUid ?? null,
    })
  }
  await batch.commit()
}
//batch.set() prepares the order documents, while batch.commit() saves them to Firestore
 
export function subscribeToMyOrders(uid, onData, onError) {
  // TODO 3: const q = query(collection(db, 'orders'), where(...))  only this student's orders
  // Hint: the field is 'studentUid' and it must equal uid.
    const q = query(
        collection(db, 'orders'),
        where('studentUid', '==', uid)
    )
    //query() is a Firebase Firestore function: it allows us to specify which documents we want to retrieve from the database.
    //look inside order collection where only select documents where studentUid is equal to the current student's UID.
  return onSnapshot( //listens to real-time changes in Firestore.
    q, //Listen for changes to the documents that match q 
    (snapshot) => { //snapshot is a parameter that receives the data returned by Firestore whenever the query has an update.
      const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) //snapshot.docs.map() converts the documents into an array of orders.
      // newest first; sorted here because where() + orderBy() on another field needs an index
      //doc Contains the documents returned by Firestore.
      orders.sort((a, b) => (b.createdAt?.toMillis?.() ?? Date.now()) - (a.createdAt?.toMillis?.() ?? Date.now()))
      //sorts the orders by creation time, with the newest orders first
      //If createdAt exists, try accessing toMillis, If toMillis exists, call it, otherwise return undefined instead of throwing an error.
      //If the timestamp conversion returns null or undefined, use the current time instead.
      onData(orders) //passes that updated array to another function.
      //onData is a callback function passed into subscribeToMyOrders().
    },
    onError,// if error occur, call it
  )
}

export function subscribeToVendorOrders(ownerUid, onData, onError){
  const q=query(collection(db, 'orders'), where('vendorOwnerUid', '==', ownerUid))
  return onSnapshot(q, (s) => onData(s.docs.map((d) =>({ id: d.id, ...d.data() }))), onError)
}

export const updateOrderStatus=(orderId, status) => updateDoc(doc(db, 'orders', orderId), {status})

// Update: change ONE field. The other fields of the order stay as they are.
export function changePickupTime(orderId, pickupTime) {
  return updateDoc(doc(db, 'orders', orderId), { pickupTime })
}

// Delete: remove the whole document.
export function cancelOrder(orderId) {
   return updateDoc(doc(db, 'orders', orderId), {
    status: 'Cancelled'
  })
  //following stretch task, instead of delete the order, it will update the order as cancelled
}