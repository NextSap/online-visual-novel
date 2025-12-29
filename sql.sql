CREATE TABLE auth (
                      userID SERIAL PRIMARY KEY,
                      username VARCHAR(50) NOT NULL UNIQUE,
                      password VARCHAR(50) NOT NULL,
                      data TEXT
);

CREATE TABLE save (
                      id SERIAL,
                      name VARCHAR(50),
                      creationDate TIMESTAMP DEFAULT now(),
                      data TEXT NOT NULL,
                      userID INT references auth(userID) ON DELETE CASCADE
)