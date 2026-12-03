CREATE DATABASE IF NOT EXISTS careertrack_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_0900_ai_ci;

USE careertrack_db;

-- 1. Users table
CREATE TABLE users (
    user_id int NOT NULL AUTO_INCREMENT,
    name varchar(100) NOT NULL,
    email varchar(150) NOT NULL,
    password varchar(255) NOT NULL,
    created_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id),
    UNIQUE KEY email (email)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;

-- 2. Companies table
CREATE TABLE companies (
    company_id int NOT NULL AUTO_INCREMENT,
    user_id int NOT NULL,
    company_name varchar(150) NOT NULL,
    website varchar(255) DEFAULT NULL,
    location varchar(150) DEFAULT NULL,
    PRIMARY KEY (company_id),
    KEY user_id (user_id)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;

-- 3. Applications table
CREATE TABLE applications (
    application_id int NOT NULL AUTO_INCREMENT,
    user_id int NOT NULL,
    company_id int NOT NULL,
    position varchar(150) NOT NULL,
    job_type varchar(50) DEFAULT NULL,
    status enum('Applied','Interview','Rejected','Selected')
        DEFAULT 'Applied',
    applied_date date DEFAULT NULL,
    notes text,
    created_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
    follow_up_date date DEFAULT NULL,
    followed_up tinyint(1) DEFAULT '0',
    PRIMARY KEY (application_id),
    KEY user_id (user_id),
    KEY company_id (company_id)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;

-- 4. Interviews table
CREATE TABLE interviews (
    interview_id int NOT NULL AUTO_INCREMENT,
    application_id int NOT NULL,
    interview_date datetime NOT NULL,
    location varchar(255) DEFAULT NULL,
    notes text,
    PRIMARY KEY (interview_id),
    KEY application_id (application_id)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;

-- 5. Password resets table
CREATE TABLE password_resets (
    id int NOT NULL AUTO_INCREMENT,
    user_id int NOT NULL,
    token_hash varchar(255) NOT NULL,
    expires_at datetime NOT NULL,
    created_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY user_id (user_id)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;