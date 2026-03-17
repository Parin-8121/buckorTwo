import requests
import sys
from datetime import datetime
import uuid
import json

class BalloonStoreAPITester:
    def __init__(self, base_url="https://buck-two-builder.preview.emergentagent.com"):
        self.base_url = base_url
        self.session_id = str(uuid.uuid4())
        self.tests_run = 0
        self.tests_passed = 0
        self.errors = []

    def log_result(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {name}")
        if details:
            print(f"    {details}")
        if success:
            self.tests_passed += 1
        else:
            self.errors.append(f"{name}: {details}")
        print()

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params or {})
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)
            
            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if success and response.status_code != 204:
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict) and response_data.get('items'):
                        details += f", Items: {len(response_data['items'])}"
                    elif isinstance(response_data, list):
                        details += f", Items: {len(response_data)}"
                    elif isinstance(response_data, dict) and 'id' in response_data:
                        details += f", ID: {response_data['id'][:8]}..."
                except:
                    pass
            
            if not success:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data.get('detail', 'Unknown error')}"
                except:
                    details += f", Response: {response.text[:100]}"
            
            self.log_result(name, success, details)
            return success, response.json() if success else {}
            
        except Exception as e:
            self.log_result(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_balloons_endpoint(self):
        """Test balloons endpoint with pagination"""
        print("🎈 Testing Balloons Endpoints")
        
        # Test basic balloons fetch
        success, data = self.run_test(
            "GET /api/balloons (page 1)",
            "GET", 
            "balloons",
            200,
            params={"page": 1, "limit": 20}
        )
        
        if success:
            total = data.get('total', 0)
            items = data.get('items', [])
            pages = data.get('pages', 0)
            self.log_result(f"Balloons data validation", 
                           len(items) > 0 and total >= 200,
                           f"Total: {total}, Items on page: {len(items)}, Pages: {pages}")
            
            # Test specific balloon
            if items:
                balloon_id = items[0]['id']
                self.run_test(
                    f"GET /api/balloons/{balloon_id}",
                    "GET",
                    f"balloons/{balloon_id}",
                    200
                )
        
        # Test with filters
        self.run_test(
            "GET /api/balloons (with category filter)",
            "GET",
            "balloons", 
            200,
            params={"category": "Standard", "page": 1, "limit": 20}
        )
        
        # Test with search
        self.run_test(
            "GET /api/balloons (with search)",
            "GET",
            "balloons",
            200,
            params={"search": "Balloon", "page": 1, "limit": 20}
        )

    def test_bundles_endpoint(self):
        """Test bundles endpoint"""
        print("🎁 Testing Bundles Endpoint")
        
        success, data = self.run_test(
            "GET /api/bundles",
            "GET",
            "bundles",
            200
        )
        
        if success:
            expected_bundles = ["Birthday Bundle", "Graduation Bundle", "Baby Shower Bundle", "Celebration Bundle"]
            bundle_names = [b['name'] for b in data]
            all_found = all(name in bundle_names for name in expected_bundles)
            self.log_result(
                "Bundles data validation",
                len(data) == 4 and all_found,
                f"Found {len(data)} bundles: {bundle_names}"
            )

    def test_weights_endpoint(self):
        """Test weights endpoint"""  
        print("⚖️ Testing Weights Endpoint")
        
        success, data = self.run_test(
            "GET /api/weights",
            "GET",
            "weights",
            200
        )
        
        if success:
            self.log_result(
                "Weights data validation",
                len(data) == 20,
                f"Found {len(data)} weights (expected 20)"
            )

    def test_ribbons_endpoint(self):
        """Test ribbons endpoint"""
        print("🎀 Testing Ribbons Endpoint")
        
        success, data = self.run_test(
            "GET /api/ribbons",
            "GET",
            "ribbons",
            200
        )
        
        if success:
            self.log_result(
                "Ribbons data validation",
                len(data) == 20,
                f"Found {len(data)} ribbons (expected 20)"
            )

    def test_cart_operations(self):
        """Test cart CRUD operations"""
        print("🛒 Testing Cart Operations")
        
        # Test empty cart initially
        success, cart_data = self.run_test(
            f"GET /api/cart/{self.session_id} (empty)",
            "GET",
            f"cart/{self.session_id}",
            200
        )
        
        if success:
            self.log_result("Empty cart validation", len(cart_data) == 0, f"Cart items: {len(cart_data)}")
        
        # Add item to cart
        cart_item = {
            "session_id": self.session_id,
            "product_id": "test-balloon-1",
            "product_type": "balloon",
            "product_name": "Test Balloon",
            "quantity": 2,
            "price": 5.99,
            "options": {"color": "Red", "helium": True}
        }
        
        success, add_result = self.run_test(
            "POST /api/cart (add item)",
            "POST",
            "cart",
            200,
            data=cart_item
        )
        
        item_id = None
        if success:
            item_id = add_result.get('id')
            self.log_result("Cart item addition", item_id is not None, f"Added item ID: {item_id}")
        
        # Get cart with items
        success, cart_data = self.run_test(
            f"GET /api/cart/{self.session_id} (with items)",
            "GET",
            f"cart/{self.session_id}",
            200
        )
        
        if success:
            self.log_result("Cart with items validation", len(cart_data) == 1, f"Cart items: {len(cart_data)}")
        
        # Update cart item quantity
        if item_id:
            self.run_test(
                f"PUT /api/cart/{item_id} (update quantity)",
                "PUT",
                f"cart/{item_id}",
                200,
                data={"quantity": 3}
            )
        
        # Remove item from cart
        if item_id:
            self.run_test(
                f"DELETE /api/cart/{item_id}",
                "DELETE", 
                f"cart/{item_id}",
                200
            )
        
        # Clear entire cart
        self.run_test(
            f"DELETE /api/cart/session/{self.session_id}",
            "DELETE",
            f"cart/session/{self.session_id}",
            200
        )

    def test_orders_endpoint(self):
        """Test order creation"""
        print("📋 Testing Orders Endpoint")
        
        # First add item to cart
        cart_item = {
            "session_id": self.session_id,
            "product_id": "test-balloon-order",
            "product_type": "balloon", 
            "product_name": "Order Test Balloon",
            "quantity": 1,
            "price": 10.00
        }
        
        add_success, _ = self.run_test(
            "POST /api/cart (for order test)",
            "POST",
            "cart",
            200,
            data=cart_item
        )
        
        if add_success:
            # Create order
            order_data = {
                "session_id": self.session_id,
                "customer_name": "Test Customer",
                "phone": "(905) 123-4567",
                "email": "test@example.com",
                "order_type": "pickup",
                "pickup_date": "2024-12-25",
                "pickup_time": "2:00 PM",
                "special_instructions": "Test order"
            }
            
            success, order_result = self.run_test(
                "POST /api/orders",
                "POST",
                "orders",
                200,
                data=order_data
            )
            
            if success:
                order_id = order_result.get('id')
                total = order_result.get('total', 0)
                self.log_result("Order creation validation", 
                               order_id and total == 10.00,
                               f"Order ID: {order_id}, Total: ${total}")
                
                # Test get order
                if order_id:
                    self.run_test(
                        f"GET /api/orders/{order_id}",
                        "GET",
                        f"orders/{order_id}",
                        200
                    )

    def test_contact_endpoint(self):
        """Test contact form submission"""
        print("📧 Testing Contact Endpoint")
        
        contact_data = {
            "name": "Test User",
            "email": "test@example.com", 
            "phone": "(905) 123-4567",
            "message": "This is a test message for API testing"
        }
        
        self.run_test(
            "POST /api/contact",
            "POST",
            "contact", 
            200,
            data=contact_data
        )

    def test_categories_endpoint(self):
        """Test categories endpoint"""
        print("📂 Testing Categories Endpoint")
        
        success, data = self.run_test(
            "GET /api/categories",
            "GET",
            "categories",
            200
        )
        
        if success:
            categories = data.get('categories', [])
            expected_categories = ["Standard", "Foil", "Latex", "Number", "Letter", "Character", "Heart", "Star"]
            all_present = all(cat in categories for cat in expected_categories)
            self.log_result("Categories validation",
                           all_present,
                           f"Categories: {categories}")

    def test_gallery_endpoints(self):
        """Test gallery endpoints including new DELETE endpoint"""
        print("🖼️ Testing Gallery Endpoints")
        
        # Test get gallery 
        success, gallery_data = self.run_test(
            "GET /api/gallery",
            "GET",
            "gallery",
            200
        )
        
        if success:
            self.log_result("Gallery data validation", 
                           isinstance(gallery_data, list),
                           f"Found {len(gallery_data)} gallery images")
            
            # Test gallery with category filter
            self.run_test(
                "GET /api/gallery (with category filter)",
                "GET",
                "gallery",
                200,
                params={"category": "Birthday"}
            )
            
            # Test delete endpoint with non-existent ID (should return 404)
            fake_id = str(uuid.uuid4())
            self.run_test(
                f"DELETE /api/gallery/{fake_id} (non-existent)",
                "DELETE",
                f"gallery/{fake_id}",
                404
            )
    
    def test_ribbons_pricing(self):
        """Test ribbons have price 0 (free ribbons feature)"""
        print("🎀 Testing Free Ribbons Pricing")
        
        success, data = self.run_test(
            "GET /api/ribbons (check free pricing)",
            "GET",
            "ribbons",
            200
        )
        
        if success:
            all_free = all(ribbon.get('price', -1) == 0.0 for ribbon in data)
            prices = [ribbon.get('price', 'N/A') for ribbon in data[:5]]  # Show first 5 prices
            self.log_result(
                "Ribbons are free validation",
                all_free,
                f"All ribbon prices are $0.00: {all_free}, Sample prices: {prices}"
            )

    def test_checkout_session_endpoint(self):
        """Test checkout session creation"""
        print("💳 Testing Checkout/Stripe Integration")
        
        # First create an order
        cart_item = {
            "session_id": self.session_id + "_checkout",
            "product_id": "test-balloon-checkout",
            "product_type": "balloon",
            "product_name": "Checkout Test Balloon", 
            "quantity": 1,
            "price": 25.99
        }
        
        # Add to cart
        add_success, _ = self.run_test(
            "POST /api/cart (for checkout test)",
            "POST", 
            "cart",
            200,
            data=cart_item
        )
        
        if add_success:
            # Create order
            order_data = {
                "session_id": self.session_id + "_checkout",
                "customer_name": "Checkout Test",
                "phone": "(905) 999-9999",
                "email": "checkout@test.com",
                "order_type": "pickup",
                "pickup_date": "2024-12-25",
                "pickup_time": "3:00 PM"
            }
            
            order_success, order_result = self.run_test(
                "POST /api/orders (for checkout)",
                "POST",
                "orders",
                200,
                data=order_data
            )
            
            if order_success:
                order_id = order_result.get('id')
                
                # Test checkout session creation
                checkout_data = {
                    "order_id": order_id,
                    "origin_url": "https://test.com"
                }
                
                # This might fail if Stripe key is not configured, which is expected
                self.run_test(
                    "POST /api/checkout/session",
                    "POST",
                    "checkout/session", 
                    200,
                    data=checkout_data
                )

    def print_summary(self):
        """Print test summary"""
        print("=" * 60)
        print("📊 BALLOON STORE API TEST SUMMARY")
        print("=" * 60)
        print(f"Total Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100) if self.tests_run > 0 else 0:.1f}%")
        
        if self.errors:
            print("\n❌ FAILED TESTS:")
            for error in self.errors:
                print(f"  • {error}")
        
        print("\n" + "=" * 60)
        return self.tests_passed == self.tests_run

def main():
    print("🚀 Starting Buck or Two Plus Balloon Store API Tests")
    print("=" * 60)
    
    tester = BalloonStoreAPITester()
    
    # Run all test suites
    tester.test_balloons_endpoint()
    tester.test_bundles_endpoint()
    tester.test_weights_endpoint() 
    tester.test_ribbons_endpoint()
    tester.test_ribbons_pricing()
    tester.test_cart_operations()
    tester.test_orders_endpoint()
    tester.test_contact_endpoint()
    tester.test_categories_endpoint()
    tester.test_gallery_endpoints()
    tester.test_checkout_session_endpoint()
    
    # Print final summary
    success = tester.print_summary()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())