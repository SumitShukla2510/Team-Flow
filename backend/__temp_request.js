const url = 'http://localhost:5000/api/auth/reset-password';
const body = { email: 'sumit2002shukla@gmail.com', newPassword: 'NewPass123!' };

(async () => {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    console.log('status:', res.status);
    console.log('ok:', res.ok);
    console.log('text:');
    console.log(await res.text());
  } catch (err) {
    console.error('fetch error:', err);
  }
})();
