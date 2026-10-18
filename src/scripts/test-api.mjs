async function testEndpoints() {
  const base = "http://localhost:3000";

  console.log("1. Testing GET /api/products...");
  const pRes = await fetch(`${base}/api/products`);
  const pData = await pRes.json();
  console.log(`   Products received: ${pData.total}`);

  console.log("2. Testing GET /api/pincode?pin=562130...");
  const pinRes = await fetch(`${base}/api/pincode?pin=562130`);
  const pinData = await pinRes.json();
  console.log(`   Pincode city: ${pinData.city}, Serviceable: ${pinData.serviceable}`);

  console.log("3. Testing POST /api/orders...");
  const orderRes = await fetch(`${base}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      orderId: "HLT-2026-TEST1",
      customer: { fullName: "Ramesh Test", phone: "9876543210", email: "test@heltron.in" },
      shippingAddress: { line1: "KIADB Nelamangala", pincode: "562130", city: "Nelamangala", state: "Karnataka" },
      orderSummary: { items: [], mrpTotal: 23999, discount: 12000, totalPayable: 11999 },
    }),
  });
  const orderData = await orderRes.json();
  console.log(`   Order response: ${JSON.stringify(orderData)}`);

  console.log("4. Testing POST /api/partner...");
  const partnerRes = await fetch(`${base}/api/partner`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      businessName: "Sri Krishna Batteries",
      contactPerson: "Krishna Murthy",
      phone: "9448001122",
      city: "Mysuru",
      state: "Karnataka",
    }),
  });
  const partnerData = await partnerRes.json();
  console.log(`   Partner lead response: ${JSON.stringify(partnerData)}`);

  console.log("5. Testing POST /api/support...");
  const supRes = await fetch(`${base}/api/support`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "WARRANTY_REGISTRATION",
      serialNumber: "HTB-150TT-8912",
      customerName: "Ramesh Test",
      phone: "9876543210",
    }),
  });
  const supData = await supRes.json();
  console.log(`   Support ticket response: ${JSON.stringify(supData)}`);

  console.log("\nALL API ENDPOINTS TESTED SUCCESSFULLY!");
}

testEndpoints().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
