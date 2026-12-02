
import { test, expect } from '@playwright/test';

const baseURL = 'https://api.practicesoftwaretesting.com';

test('Create cart and add a product', async ({ request }) => {
    let cartId: string | undefined;

    try {
        // Step 1: Get the list of products
        const productsResponse = await request.get(baseURL + '/products');

        expect(productsResponse.status()).toBe(200);

        const products = await productsResponse.json();
        const productId = products.data[0].id;

        // Step 2: Create a new cart
        const cartResponse = await request.post(baseURL + '/carts');

        expect(cartResponse.status()).toBe(201);// CART IS CREATED

        const cart = await cartResponse.json();
        cartId = cart.id;

        expect(cartId).toBeTruthy();

        // Step 3: Add the product to the cart
        const addResponse = await request.post(baseURL + '/carts/' + cartId, {
            data: {
                product_id: productId,
                quantity: 1
            }
        });

        expect(addResponse.status()).toBe(200);

        const addResult = await addResponse.json();
        expect(addResult).toHaveProperty('result');

        // Step 4: Check the cart contents
        const checkCart = await request.get(baseURL + '/carts/' + cartId);

        expect(checkCart.status()).toBe(200);

        const cartDetails = await checkCart.json();

        expect(cartDetails.cart_items[0].product_id).toBe(productId);
        expect(cartDetails.cart_items[0].quantity).toBe(1);

    } finally {
        // Step 5: Delete the cart
        if (cartId) {
            await request.delete(baseURL + '/carts/' + cartId);
        }
    }
});

test('Request a cart that does not exist', async ({ request }) => {

    const cartId = 'cart-12345';

    const response = await request.get(baseURL + '/carts/' + cartId);

    expect(response.status()).toBe(404);
});
