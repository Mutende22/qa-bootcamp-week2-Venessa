
import { test, expect } from '@playwright/test';

const baseURL = 'https://api.practicesoftwaretesting.com';

// TEST 1: Create cart, add product and verify response
test('Create cart by adding a product', async ({ request }) => {
    let cartId: string | undefined;

    try {
        // Get a product to add to the cart
        const productsResponse = await request.get("${baseURL}/products");

        expect(productsResponse.status()).toBe(200); //200 means OK

        const productsBody = await productsResponse.json();
        const productId = productsBody.data[0].id;

        expect(productId).toBeTruthy();

        // Creating a new cart - using the POST /carts endpoint
        const createCartResponse = await request.post("${baseURL}/carts");

        expect(createCartResponse.status()).toBe(201); //201 means Created

        const createCartBody = await createCartResponse.json();
        const cartId = createCartBody.id;

        expect(createCartBody).toHaveProperty('id');
        expect(typeof cartId).toBe('string');

        // Add a product to the newly created cart
        const addProductResponse = await request.post(
            "${baseURL}/carts/${cartId}",
            {
                data: {
                    product_id: productId,
                    quantity: 1
                }
            }
        );

        expect(addProductResponse.status()).toBe(200);

        const addProductBody = await addProductResponse.json();

        expect(addProductBody).toHaveProperty('result');
        expect(addProductBody.result).toBe('item added or updated');

        // Verify the cart contains the product
        const cartResponse = await request.get(`${baseURL}/carts/${cartId}`);

        expect(cartResponse.status()).toBe(200);

        const cartBody = await cartResponse.json();

        expect(cartBody.id).toBe(cartId);
        expect(cartBody.cart_items[0].product_id).toBe(productId);
        expect(cartBody.cart_items[0].quantity).toBe(1);

    } finally {
        // Delete the cart even if an assertion fails
        if (cartId) {
            const deleteResponse = await request.delete(
                "${baseURL}/carts/${cartId}"
            );

            expect(deleteResponse.status()).toBe(204);
        }
    }
});


// TEST 2: Request a cart that does not exist
test('GET cart should return 404 for a non-existent cart', async ({ request }) => {

    const nonExistentCartId = 'cart-does-not-exist-12345';

    const response = await request.get(
        "${baseURL}/carts/${nonExistentCartId}"
    );

    expect(response.status()).toBe(404);
});
