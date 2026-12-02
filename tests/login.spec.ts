
import test, { expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';

test('Registered user can log in with valid credentials', async ({ page }) => {

    const loginPage = new LoginPage(page);

    // Navigate to the login page
    await loginPage.goto();

    // Enter valid credentials and log in
    await loginPage.login('vee@gmail.com', 'Muthetheni@22');

    // Verify successful login
    await expect(page).toHaveURL('https://practicesoftwaretesting.com/account');
});
