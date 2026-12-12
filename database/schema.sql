PRAGMA foreign_keys = ON;

CREATE TABLE "CATEGORY" (
	id INTEGER NOT NULL, 
	name TEXT NOT NULL, 
	PRIMARY KEY (id), 
	UNIQUE (name)
);

CREATE TABLE "CUSTOMER" (
	id INTEGER NOT NULL, 
	full_name TEXT NOT NULL, 
	email TEXT NOT NULL, 
	phone TEXT NOT NULL, 
	PRIMARY KEY (id)
);

CREATE TABLE "PAYMENT_INFO" (
	id INTEGER NOT NULL, 
	mock_reference TEXT NOT NULL, 
	demo_method TEXT NOT NULL, 
	PRIMARY KEY (id), 
	CHECK (demo_method IN ('visa_4242','mastercard_5555')), 
	UNIQUE (mock_reference)
);

CREATE TABLE "SHIPPING_INFO" (
	id INTEGER NOT NULL, 
	street TEXT NOT NULL, 
	apartment TEXT, 
	city TEXT NOT NULL, 
	state TEXT NOT NULL, 
	zip TEXT NOT NULL, 
	method TEXT NOT NULL, 
	estimated_delivery_date TEXT NOT NULL, 
	PRIMARY KEY (id), 
	CHECK (method IN ('standard','express'))
);

CREATE TABLE "CUSTOMER_ORDER" (
	id INTEGER NOT NULL, 
	customer_id INTEGER NOT NULL, 
	shipping_info_id INTEGER NOT NULL, 
	payment_info_id INTEGER NOT NULL, 
	confirmation_number TEXT NOT NULL, 
	submission_key TEXT NOT NULL, 
	created_at TEXT NOT NULL, 
	status TEXT DEFAULT 'New' NOT NULL, 
	subtotal_cents INTEGER NOT NULL CHECK (typeof(subtotal_cents)='integer' AND subtotal_cents>=0), 
	shipping_cents INTEGER NOT NULL CHECK (typeof(shipping_cents)='integer' AND shipping_cents>=0), 
	total_cents INTEGER NOT NULL CHECK (typeof(total_cents)='integer' AND total_cents>=0), 
	PRIMARY KEY (id), 
	CHECK (total_cents=subtotal_cents+shipping_cents), 
	FOREIGN KEY(customer_id) REFERENCES "CUSTOMER" (id), 
	UNIQUE (shipping_info_id), 
	FOREIGN KEY(shipping_info_id) REFERENCES "SHIPPING_INFO" (id), 
	UNIQUE (payment_info_id), 
	FOREIGN KEY(payment_info_id) REFERENCES "PAYMENT_INFO" (id), 
	UNIQUE (confirmation_number), 
	UNIQUE (submission_key)
);

CREATE TABLE "PRODUCT" (
	id INTEGER NOT NULL, 
	category_id INTEGER NOT NULL, 
	name TEXT NOT NULL, 
	description TEXT NOT NULL, 
	price_cents INTEGER NOT NULL CHECK (typeof(price_cents)='integer' AND price_cents>=0), 
	image_path TEXT NOT NULL, 
	specifications_json TEXT NOT NULL, 
	featured_rank INTEGER, 
	PRIMARY KEY (id), 
	FOREIGN KEY(category_id) REFERENCES "CATEGORY" (id)
);

CREATE TABLE "PRODUCT_VARIANT" (
	id INTEGER NOT NULL, 
	product_id INTEGER NOT NULL, 
	size_code TEXT NOT NULL, 
	stock INTEGER NOT NULL CHECK (typeof(stock)='integer' AND stock>=0), 
	PRIMARY KEY (id), 
	UNIQUE (product_id, size_code), 
	FOREIGN KEY(product_id) REFERENCES "PRODUCT" (id)
);

CREATE TABLE "CUSTOMER_ORDER_LINE_ITEM" (
	id INTEGER NOT NULL, 
	order_id INTEGER NOT NULL, 
	variant_id INTEGER NOT NULL, 
	product_name TEXT NOT NULL, 
	size_code TEXT NOT NULL, 
	unit_price_cents INTEGER NOT NULL CHECK (typeof(unit_price_cents)='integer' AND unit_price_cents>=0), 
	quantity INTEGER NOT NULL CHECK (typeof(quantity)='integer' AND quantity>=1), 
	PRIMARY KEY (id), 
	UNIQUE (order_id, variant_id), 
	FOREIGN KEY(order_id) REFERENCES "CUSTOMER_ORDER" (id), 
	FOREIGN KEY(variant_id) REFERENCES "PRODUCT_VARIANT" (id)
);
