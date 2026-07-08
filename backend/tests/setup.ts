process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = process.env.DATABASE_URL || '******localhost:5432/smart_healthcare';
process.env.JWT_ACCESS_SECRET = 'test_access';
process.env.JWT_REFRESH_SECRET = 'test_refresh';
