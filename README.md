
Hideaway is a ecommerce website that i created in Next-JS. 
The tech stack that i used for this project is:
Next-JS, SQLite and TypeScript. 

Tailwind for styling, GSAP for animations, Zod and BcryptJS for validation and verification 

<br>

Hideaway is an archive fashion ecommerce website that includes: Routing, filtering, sorting and pagination and more. 
The goal of this project was to strengthen my skills with Next and Typescript, and build a fullstack project with a database in the Next-JS framework.

Authorization and cart are handled with cookies that are created on the server side. Guests have their own cart that they can purchase from which will be merged into a new cart when the user registers or logins. 

<br><br>

**Data filtering**

for data filtering i have a primary function getProducts that takes the arguments of sort, filter and search. 

Initially it connects with the products table in the database using an sql query for all products, then handles each different use cases if the arguments are being passed to it. Depending on which or (multiple queries) are present it will add to the initial query with concatenation to retrieve the data the user is requesting. I used placeholders for the queries to keep the user input separate to protect from sql injections. It also takes arguments for both page and productsPerPage if provided, it limits the results to one page's worth of rows and uses OFFSET to skip the rows from earlier pages, passing both values through placeholders. 

<img width="970" height="811" alt="Screenshot 2026-12-17 at 2 38 27 PM" src="https://github.com/user-attachments/assets/84a6171e-be41-4bed-8624-c20a0d63ee34" />

On the frontend I import getProducts and getProductsCount into the server component ProductsBrowser and call and await them. If the results of getProducts is 0 for some reason we redirect the user to the not found page to handle the sad path. I handled the totalPages by calculating the total number of pages (being at least 1) from the matching products returned, then redirecting to the shop page. This also protects from the user typing different pages in the URL.

finally we pass the (filtered or unfiltered) products, and the page and totalPages to the productsGird and PaginationControls components to render. This allows all server fetching to be done on the top level server components and keep the client components to handle the rendering to ensure good separation of concerns.  

<img width="705" height="912" alt="Screenshot 2026-12-17 at 2 58 16 PM" src="https://github.com/user-attachments/assets/8afc6783-f5e5-4634-9ad3-79e3d20bfce2" />

<br><br>

**Authorization**

Authorization is all handled on the server side, where i create the user's session and permissions as close to the data as possible. 

I used zod for verification of the user input from the forms when registering or logging in. This also protects from unwanted code being inserted. 

<img width="516" height="156" alt="Screenshot 2026-12-17 at 3 19 19 PM" src="https://github.com/user-attachments/assets/11a7d5b5-7ae9-4020-93eb-24e88951e69f" />

registration, and login work similarly with some differences 

firstly they both check the zod result of the verification and if it fails it will return an error to the front end. The I deconstruct the inputs from the result object. 

for registration: 
a try catch will firstly run an sql query to check if the user already exists, if they do i return and error message to the form that user already exists. Once passed i hash the users password using bcryptjs. Then i will add the new user to the users table with the name, email and hashed password. 

<img width="762" height="627" alt="Screenshot 2026-12-17 at 3 22 54 PM" src="https://github.com/user-attachments/assets/08664d51-2216-41dd-ab5e-35b9997cfede" />

for login:
accepts the formData, verifies with zod, gets the user from the users table. 
uses bcrypt compare to compare the hashed password with the users input. If matched creates a session and merges their cart.

when checks passed i call createSession and pass it the LastId or userId.

<br><br>

**Sessions**

i used jose to sign and verify tokens for the users sessions. 
the secret key is kept in a environment variable then encoded.

A cookie is then created and given an expiry date and encrypted. The cookie is signed with the secret key from the env, then the session is set.

<img width="463" height="229" alt="Screenshot 2026-12-17 at 3 54 18 PM" src="https://github.com/user-attachments/assets/d71c3717-0b5e-4fa1-a7b5-ef7cb20cddee" />

<img width="383" height="132" alt="Screenshot 2026-12-17 at 3 54 43 PM" src="https://github.com/user-attachments/assets/9123f6f5-0bad-4df6-a0e0-2b371a3236d7" />

<br><br>

for logout i delete the session: 

<img width="382" height="77" alt="Screenshot 2026-12-17 at 4 08 10 PM" src="https://github.com/user-attachments/assets/90dc8bea-1f66-48ca-a12b-6e5cfade0237" />

and jwtVerify to decrypt the session for things like the cart. 

<br><br>

**Cart**

for all the cart functions i start by checking for a session and getting the token from its value, if it exists i decrypt the token from the sessions above. 
Then i retrieve the user id from the session, if none the guestId is retrieved from the guest session. 

the add to cart function checks if the user has a cart, if not creates a new one with the id being a UUID and the userId. If no userId switches to the guestId instead.

<img width="580" height="733" alt="Screenshot 2026-12-17 at 6 45 51 PM" src="https://github.com/user-attachments/assets/978940c2-2ea0-4e72-95c4-f4ac3f0a0e0a" />

The cartId is assigned to either the user or guest id. Then the different functions will either get the count or items with that query using it as a placeholder. 
after the cart is created a cart cookie is created with the cart id finally the new item is added once the cart is either found or created. 

<img width="551" height="140" alt="Screenshot 2026-12-17 at 4 30 25 PM" src="https://github.com/user-attachments/assets/7d500b95-6371-48b9-80bd-79eb3f14cd88" />

<br><br>


count:

<img width="665" height="486" alt="Screenshot 2026-12-17 at 6 42 09 PM" src="https://github.com/user-attachments/assets/fc4765cc-4f33-4877-a723-d33c8c89130b" />


items:

<img width="1338" height="341" alt="Screenshot 2026-12-17 at 4 13 58 PM" src="https://github.com/user-attachments/assets/2936490a-3dd1-4a34-b68b-a4e99ceb3c93" />

deleteItems:

<img width="761" height="574" alt="Screenshot 2026-12-17 at 4 14 22 PM" src="https://github.com/user-attachments/assets/e0bd47b6-f176-4e7a-bd68-41f085cd5290" />

<br><br>

**Frontend**

the main layout renders the navbar, footer and page transition (main font aswell). 
the other pages are then rendered as children components.

each page will render its own server component like productBrowser, shopBrowser, cartBrowser which is responsible for handling the server functions of that page, the passing down the props for the other UI components. 


<img width="590" height="604" alt="Screenshot 2026-12-17 at 4 37 30 PM" src="https://github.com/user-attachments/assets/748dda86-0e4f-409d-9d5e-fe2f289a026b" />

the shop page uses a dynamic route to load the detail page of each product, which then calls a util function to get the details of that product using the params object from the URL.

<img width="598" height="251" alt="Screenshot 2026-12-17 at 4 49 16 PM" src="https://github.com/user-attachments/assets/c9b0240b-5d40-45f4-8e9a-3c85be6e5a1d" />

<img width="266" height="140" alt="Screenshot 2026-12-17 at 4 47 14 PM" src="https://github.com/user-attachments/assets/449a0f83-b010-48d4-9014-3571c4788f21" />


<br><br>

in the shopFilterControls and sortControls components i use useSearchParams, useRouter, usePathname to handle getting the filter or sort setting them as urlSearchParams then pushing them to the url.  getProducts function uses them on the server to update the products based on the users queries. I also read the url to see the pathname to style which filters are active in the UI. 

<img width="910" height="779" alt="Screenshot 2026-12-17 at 4 56 10 PM" src="https://github.com/user-attachments/assets/c9fd1ced-481d-48f8-acb8-13b81dd99c48" />

<br><br>

finally i used GSAP for the animations, tailwind styling & break points for screen responsiveness. i did my best to  adhere to A11y compliance during the development of hideaway to ensure usability for all users. 




















