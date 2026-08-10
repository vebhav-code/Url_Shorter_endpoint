# FastAPI URL Shortener API

A basic URL shortener API built with FastAPI, SQLAlchemy, and PostgreSQL.

## Features
* **FastAPI** for high-performance API routing and validation.
* **PostgreSQL** for persistent relational data storage.
* **SQLAlchemy (ORM)** for database interactions.
* **Pydantic** for automatic request validation.

## Prerequisites
* Python 3.8+
* PostgreSQL server installed and running.

## Local Setup Instructions

### 1. Database Setup
Create a local PostgreSQL database for the project. You can do this via `psql` or a tool like pgAdmin:
```sql
CREATE DATABASE shortener_db;