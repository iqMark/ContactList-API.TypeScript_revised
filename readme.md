Create the project 

    >>> mkdir contactlist-api
    >>> cd contactlist-api

    >>> npm init -y
    
    >>> // install dependencies
    >>> npm i express
    >>> npm i -D typescript @types/express @types/node
    >>> Create tsconfig.json in the project root directory

Run the API
    >>> npm run dev    // Development mode
    >>> npm run build  // Production

    >>> npm start

Contacts CRUD
•	GET /contacts
•	GET /contacts/:id
•	POST /contacts
•	PUT /contacts/:id
•	PATCH /contacts/:id
•	DELETE /contacts/:id

Example create (POST /contacts):
{
  "firstName": "Adam",
  "lastName": "Louisville",
  "email": "adam@history.com",
  "phone": "555-222-3333"
}
      