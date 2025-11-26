-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (managed by Supabase Auth)
-- Note: We don't create a separate users table as Supabase Auth handles user management

-- Products table
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    images JSONB DEFAULT '[]',
    category VARCHAR(50) NOT NULL,
    colors JSONB DEFAULT '[]',
    sizes JSONB DEFAULT '[]',
    in_stock BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Cart Items table
CREATE TABLE cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1,
    selected_color VARCHAR(50),
    selected_size VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, product_id, selected_color, selected_size)
);

-- Orders table
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'pending',
    total_amount DECIMAL(10,2) NOT NULL,
    shipping_address JSONB NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order Items table
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),
    quantity INTEGER NOT NULL,
    price_at_purchase DECIMAL(10,2) NOT NULL,
    selected_color VARCHAR(50),
    selected_size VARCHAR(20)
);

-- Create indexes
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_cart_items_user_id ON cart_items(user_id);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);

-- Grant permissions
GRANT SELECT ON products TO anon;
GRANT ALL PRIVILEGES ON cart_items TO authenticated;
GRANT ALL PRIVILEGES ON orders TO authenticated;
GRANT ALL PRIVILEGES ON order_items TO authenticated;

-- Enable Row Level Security
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Cart items policies
CREATE POLICY "Users can view their own cart items" ON cart_items
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own cart items" ON cart_items
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own cart items" ON cart_items
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own cart items" ON cart_items
    FOR DELETE USING (auth.uid() = user_id);

-- Orders policies
CREATE POLICY "Users can view their own orders" ON orders
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own orders" ON orders
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Insert sample products
INSERT INTO products (name, description, price, images, category, colors, sizes, in_stock) VALUES
('Premium Synthetic Long Wavy', 'Beautiful long wavy synthetic wig with natural-looking fibers. Heat-resistant and easy to maintain.', 89.99, '["https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20long%20wavy%20synthetic%20wig%2C%20professional%20product%20photo%2C%20clean%20background&image_size=square"]', 'synthetic', '["Black", "Brown", "Blonde"]', '["Small", "Medium", "Large"]', true),
('Human Hair Lace Front Bob', 'Natural human hair lace front wig in a stylish bob cut. Can be styled with heat tools.', 249.99, '["https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=human%20hair%20lace%20front%20bob%20wig%2C%20professional%20product%20photo%2C%20clean%20background&image_size=square"]', 'human-hair', '["Natural Black", "Dark Brown", "Light Brown"]', '["Small", "Medium", "Large"]', true),
('Curly Lace Front Wig', 'Gorgeous curly lace front wig with natural hairline. Perfect for everyday wear.', 159.99, '["https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=curly%20lace%20front%20wig%2C%20professional%20product%20photo%2C%20clean%20background&image_size=square"]', 'lace-front', '["Jet Black", "Chocolate Brown", "Honey Blonde"]', '["Small", "Medium", "Large"]', true),
('Short Pixie Cut Wig', 'Chic short pixie cut synthetic wig. Lightweight and comfortable for all-day wear.', 69.99, '["https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=short%20pixie%20cut%20synthetic%20wig%2C%20professional%20product%20photo%2C%20clean%20background&image_size=square"]', 'synthetic', '["Black", "Brown", "Auburn"]', '["Small", "Medium", "Large"]', true),
('Long Straight Human Hair', 'Luxurious long straight human hair wig. Premium quality that can be colored and styled.', 299.99, '["https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=long%20straight%20human%20hair%20wig%2C%20professional%20product%20photo%2C%20clean%20background&image_size=square"]', 'human-hair', '["Natural Black", "Brown", "Blonde"]', '["Small", "Medium", "Large"]', true),
('Wavy Lace Front Wig', 'Natural wavy lace front wig with realistic hairline. Perfect for special occasions.', 189.99, '["https://trae-api-us.mchost.guru/api/ide/v1/text_to_image?prompt=wavy%20lace%20front%20wig%2C%20professional%20product%20photo%2C%20clean%20background&image_size=square"]', 'lace-front', '["Black", "Brown", "Chestnut"]', '["Small", "Medium", "Large"]', true);