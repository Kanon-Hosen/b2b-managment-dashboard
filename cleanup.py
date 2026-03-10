import re
import os

with open("ts_errors.log", "r") as f:
    lines = f.readlines()

changes = {} # filepath -> {line_num: [vars]}

for line in lines:
    match = re.search(r"^(.*?)\((\d+),\d+\): error .*?: '(.*?)' is declared", line)
    if match:
        file = match.group(1).strip()
        line_num = int(match.group(2)) - 1 # 0-indexed
        var = match.group(3).strip()
        
        if file not in changes:
            changes[file] = {}
        if line_num not in changes[file]:
            changes[file][line_num] = []
        changes[file][line_num].append(var)

for file, modifications in changes.items():
    if not os.path.exists(file): continue
    
    with open(file, "r") as f:
        content = f.readlines()
        
    for line_num, vars in modifications.items():
        if line_num >= len(content): continue
        text = content[line_num]
        
        # Only process lines that are imports or simple destructuring for safety
        if "import" in text or "const {" in text or "let {" in text:
            for var in vars:
                # Remove from { var, ... } or { ..., var }
                text = re.sub(rf'\b{var}\b\s*,\s*', '', text)
                text = re.sub(rf',\s*\b{var}\b', '', text)
                # Remove if it's the only one { var } -> will leave {  } which we handle next
                text = re.sub(rf'\b{var}\b', '', text)
            
            # Clean up empty import braces
            if re.search(r'\{\s*\}', text):
                if re.search(r'import\s+\{\s*\}\s+from', text):
                    text = "" # Remove entire line if it's just `import {} from ...`
                else:
                    text = re.sub(r'\{\s*\}', '{}', text)
                    
            content[line_num] = text
        else:
            # If it's a regular variable declaration like `const loading = true;` we comment it out
            # Or just ignore to be safe and avoid breaking code.
            pass

    with open(file, "w") as f:
        f.writelines(content)
print("Cleanup complete.")
