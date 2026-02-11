import urllib.request
import urllib.parse
import json
import os

# Constants
API_URL = "https://khrum-backend.onrender.com/analyze-food"
FILE_PATH = ".temp/chicken.jpg"
USER_ID = "test_user_1"

def encode_multipart_formdata(fields, files):
    boundary = b'----WebKitFormBoundary7MA4YWxkTrZu0gW'
    body = []
    
    for key, value in fields.items():
        body.append(b'--' + boundary)
        body.append(f'Content-Disposition: form-data; name="{key}"'.encode('utf-8'))
        body.append(b'')
        body.append(str(value).encode('utf-8'))
        
    for key, (filename, content, content_type) in files.items():
        body.append(b'--' + boundary)
        body.append(f'Content-Disposition: form-data; name="{key}"; filename="{filename}"'.encode('utf-8'))
        body.append(f'Content-Type: {content_type}'.encode('utf-8'))
        body.append(b'')
        body.append(content)
        
    body.append(b'--' + boundary + b'--')
    body.append(b'')
    
    content_type = f'multipart/form-data; boundary={boundary.decode("utf-8")}'
    return b'\r\n'.join(body), content_type

def test_api():
    print(f"Testing API at: {API_URL}")
    print(f"Uploading file: {FILE_PATH}")

    try:
        with open(FILE_PATH, 'rb') as f:
            file_content = f.read()
            
        fields = {'user_id': USER_ID}
        files = {'file': ('chicken.jpg', file_content, 'image/jpeg')}
        
        body, content_type = encode_multipart_formdata(fields, files)
        
        req = urllib.request.Request(API_URL, data=body)
        req.add_header('Content-Type', content_type)
        
        try:
            with urllib.request.urlopen(req) as response:
                result = response.read().decode('utf-8')
                print(f"Status Code: {response.getcode()}")
                print(f"Response: {result}")
        except urllib.error.HTTPError as e:
            print(f"HTTP Error: {e.code}")
            print(f"Error Content: {e.read().decode('utf-8')}")
                
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_api()
