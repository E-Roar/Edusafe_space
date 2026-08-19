import os
import re

replacements = {
    r'optim-atlas': 'edusafe-space',
    r'OptimAtlas': 'EduSafe.Space',
    r'optimatlas_user': 'edusafe_user',
    r'optimatlas\.app': 'edusafe.space',
    r'optimatlas\.ai': 'edusafe.space',
    r'schoolia_chat_history': 'edusafe_chat_history',
    r'schoolia_chat_pos': 'edusafe_chat_pos'
}

def process_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            
        new_content = content
        for pattern, replacement in replacements.items():
            new_content = re.sub(pattern, replacement, new_content)
            
        if new_content != content:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Updated: {filepath}")
    except Exception as e:
        print(f"Failed {filepath}: {e}")

def walk_dir(root_dir):
    for dirpath, dirnames, filenames in os.walk(root_dir):
        # skip node_modules, .git, etc
        if 'node_modules' in dirnames:
            dirnames.remove('node_modules')
        if '.git' in dirnames:
            dirnames.remove('.git')
        if 'dist' in dirnames:
            dirnames.remove('dist')
        if '.svelte-kit' in dirnames:
            dirnames.remove('.svelte-kit')
            
        for filename in filenames:
            if filename.endswith(('.ts', '.js', '.svelte', '.json', '.html', '.md', '.css')):
                # skip package-lock.json to avoid manual touch (better to npm i)
                if filename == 'package-lock.json':
                    continue
                filepath = os.path.join(dirpath, filename)
                process_file(filepath)

if __name__ == '__main__':
    walk_dir('.')
