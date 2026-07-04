import re

def safe_filename(name):
    return re.sub(r'\W+', '_', name)