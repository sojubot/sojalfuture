
-- MySQL Database Schema for FutureFit Goal

CREATE DATABASE IF NOT EXISTS futurefit_db;
USE futurefit_db;

-- Table for user authentication and profile
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    age INT,
    ssc_score VARCHAR(50),
    hsc_score VARCHAR(50),
    education VARCHAR(100),
    skills TEXT, -- JSON array of strings
    interests TEXT, -- JSON array of strings
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table for storing raw test scores
CREATE TABLE test_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    logical_reasoning INT,
    pattern_recognition INT,
    memory INT,
    problem_solving INT,
    extroversion INT,
    risk_taking INT,
    creativity INT,
    leadership INT,
    eq INT,
    tested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Table for storing AI generated deep analysis
CREATE TABLE ai_analysis (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    strength_score INT,
    growth_potential INT,
    suggested_domains TEXT, -- JSON blob
    roadmap TEXT, -- JSON blob
    personal_brand TEXT, -- JSON blob
    skill_gaps TEXT, -- JSON blob
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
