#!/usr/bin/env python3
# Deploy staged build into /opt/perseus/app. Keep data dir (outside app) and bin/node untouched.
import os, shutil, subprocess

LIVE='/opt/perseus/app'
TEST='/opt/perseus-test/app'
BAK='/opt/perseus/.app-old-deploy-backup'

def data_dir():
    # Read the real data dir from the service env; fall back, never guess silently.
    try:
        with open('/etc/perseus.env') as f:
            for line in f:
                line = line.strip()
                if line.startswith('SENTINEL_DATA_DIR='):
                    v = line.split('=', 1)[1].strip().strip('"').strip("'")
                    if v:
                        return v
    except FileNotFoundError:
        pass
    return '/opt/perseus/data'

# keep a quick rollback copy
if os.path.exists(BAK): shutil.rmtree(BAK)
shutil.copytree(LIVE, BAK)

# Replace app contents
for name in os.listdir(LIVE):
    p=os.path.join(LIVE,name)
    if os.path.isdir(p): shutil.rmtree(p)
    else: os.remove(p)
for name in os.listdir(TEST):
    src=os.path.join(TEST,name)
    dst=os.path.join(LIVE,name)
    if os.path.isdir(src): shutil.copytree(src,dst)
    else: shutil.copy2(src,dst)

# Ownership guard: files copied while running as root come out root-owned, and
# the service runs as `perseus`. Without this the next start can crash with
# SQLITE_READONLY / EACCES on the app and on the sqlite data dir.
for path in (LIVE, data_dir()):
    os.makedirs(path, exist_ok=True)
    subprocess.run(['chown', '-R', 'perseus:perseus', path], check=True)

# Node binary stays at /opt/perseus/bin/node (unchanged, used by start.sh)
print('Deployed. Live app files:', os.listdir(LIVE)[:10])
