export const REVISION_QUIZ_BANKS = {
  "1": {
    "module": "Day 1: Linux & Production Networking",
    "questions": [
      {
        "id": "d1_1",
        "concept": "Linux Processes & Load Triage",
        "q": "A 4-core Linux production server shows a Load Average of 16.0 in `uptime`, yet `top` shows CPU usage is only 15%. What is the most likely root cause?",
        "options": [
          "Processes are stuck in Uninterruptible Sleep (D state) waiting on Disk I/O or NFS",
          "The CPU clock speed has been throttled by systemd",
          "Zombie processes (Z state) are consuming all CPU cores",
          "The server has run out of ephemeral TCP ports"
        ],
        "answer": 0,
        "explanation": "Linux load average counts both runnable (R) and uninterruptible sleep (D) tasks. High load with low CPU usage almost always indicates heavy I/O wait (confirm via `iostat -xz 1` and `vmstat 1`)."
      },
      {
        "id": "d1_2",
        "concept": "Linux Processes & Load Triage",
        "q": "What is the exact difference between sending `kill -15 <PID>` (SIGTERM) and `kill -9 <PID>` (SIGKILL) to a backend process?",
        "options": [
          "SIGTERM asks the process to shut down gracefully (can be caught for cleanup); SIGKILL terminates immediately via the kernel without cleanup",
          "SIGTERM kills child processes only; SIGKILL kills the entire process group",
          "SIGTERM restarts the process via systemd; SIGKILL pauses it",
          "Both behave identically on Linux kernel 5.x and above"
        ],
        "answer": 0,
        "explanation": "SIGTERM (15) lets applications flush buffers, close DB connections, and drain HTTP requests. SIGKILL (9) cannot be caught or ignored and risks data corruption."
      },
      {
        "id": "d1_3",
        "concept": "Linux Processes & Load Triage",
        "q": "You notice dozens of processes in `Z` (Zombie/Defunct) state in `ps aux`. Why does `kill -9` on a zombie PID fail to remove it?",
        "options": [
          "A zombie process is already dead; only its parent process reaping its exit status (or terminating/restarting the parent) clears the PID table entry",
          "Zombie processes run in kernel space with root privileges",
          "Only `kill -1` (SIGHUP) can remove zombie entries",
          "Zombies are locked by cgroups until reboot"
        ],
        "answer": 0,
        "explanation": "A zombie holds only a process-table entry waiting for its parent to call `wait()`. Sending SIGCHLD to the parent or restarting a buggy parent allows init/PID 1 to reap it."
      },
      {
        "id": "d1_4",
        "concept": "Linux Processes & Load Triage",
        "q": "Which `free -m` column most accurately tells you how much RAM is actually usable for launching new applications without swapping?",
        "options": [
          "available",
          "free",
          "shared",
          "buff/cache"
        ],
        "answer": 0,
        "explanation": "Linux aggressively uses unused RAM for disk page cache (`buff/cache`), which can be reclaimed instantly. The `available` column estimates memory ready for new workloads without swapping."
      },
      {
        "id": "d1_5",
        "concept": "Linux Processes & Load Triage",
        "q": "Which command traces live system calls (file opens, network connects, permission errors) made by a running process PID 4321?",
        "options": [
          "strace -f -p 4321",
          "journalctl -p 4321",
          "lsblk -p 4321",
          "sysctl -p 4321"
        ],
        "answer": 0,
        "explanation": "`strace -f -p <PID>` attaches to a running process and its child threads to show exact syscalls (`openat`, `connect`, `EACCES`), invaluable when app logs are silent."
      },
      {
        "id": "d1_6",
        "concept": "Linux Processes & Load Triage",
        "q": "A container or Linux process exits with Exit Code 137. What does 137 mathematically signify in Linux?",
        "options": [
          "128 + 9 (SIGKILL), typically triggered by the Linux OOM Killer",
          "128 + 9 (SIGTERM), indicating a graceful shutdown",
          "128 + 9 (SIGSEGV), indicating a bad file descriptor",
          "Application syntax error in shell script"
        ],
        "answer": 0,
        "explanation": "In Linux/POSIX, termination by signal N yields exit code 128 + N. 137 = 128 + 9 (SIGKILL), most commonly caused by the OOM killer enforcing memory limits."
      },
      {
        "id": "d1_7",
        "concept": "Disk, Inodes & File Descriptors",
        "q": "Your Jenkins server throws `No space left on device`, yet `df -h` shows 40% free disk space. Which command checks the most likely hidden cause first?",
        "options": [
          "df -i (check inode exhaustion)",
          "du -sh /tmp (check directory size)",
          "lsblk (check block devices)",
          "fdisk -l (check partition table)"
        ],
        "answer": 0,
        "explanation": "Millions of tiny files (e.g., cron mail or temp files) can exhaust 100% of filesystem inodes (`df -i`) while gigabytes of raw disk blocks remain free."
      },
      {
        "id": "d1_8",
        "concept": "Disk, Inodes & File Descriptors",
        "q": "You deleted a huge 20 GB log file using `rm /var/log/app.log`, but `df -h` still shows 100% disk usage. Why, and how do you find the culprit?",
        "options": [
          "A running process still holds an open file descriptor to the deleted file; find it with `lsof +L1` or `lsof | grep deleted`",
          "Linux moves deleted files to `/root/.Trash` until cron runs",
          "Ext4 journals take 24 hours to release freed blocks",
          "You must run `chmod 777` before `rm`"
        ],
        "answer": 0,
        "explanation": "Disk blocks aren't reclaimed until the last open file descriptor is closed. Use `lsof +L1` to identify the PID, then gracefully reload/restart it (or truncate with `: > /proc/<pid>/fd/<fd>`)."
      },
      {
        "id": "d1_9",
        "concept": "Disk, Inodes & File Descriptors",
        "q": "An API server under heavy traffic starts throwing `Too many open files` (`EMFILE`). Which Linux setting controls per-process file descriptor limits?",
        "options": [
          "ulimit -n (and `/etc/security/limits.conf` or systemd `LimitNOFILE=`)",
          "sysctl net.ipv4.ip_forward",
          "chmod +t on /var/run",
          "fstab noatime mount option"
        ],
        "answer": 0,
        "explanation": "In Linux, every TCP socket and open file consumes a file descriptor. Raising `LimitNOFILE` in the systemd unit or `limits.conf` (`ulimit -n`) resolves `EMFILE` under high concurrency."
      },
      {
        "id": "d1_10",
        "concept": "Disk, Inodes & File Descriptors",
        "q": "What is the key difference between a hard link and a symbolic (soft) link in Linux?",
        "options": [
          "A hard link shares the exact same inode as the target file (cannot cross filesystems); a symlink has its own inode pointing to a path string",
          "A symlink shares the same inode; a hard link copies the file data twice",
          "Hard links work on directories by default; symlinks only work on files",
          "Deleting the original file breaks a hard link immediately"
        ],
        "answer": 0,
        "explanation": "Hard links point directly to the underlying inode (data survives until link count hits 0). Symlinks reference a path and become dangling if the target moves or is deleted."
      },
      {
        "id": "d1_11",
        "concept": "Disk, Inodes & File Descriptors",
        "q": "Why should you truncate an active growing log file using `truncate -s 0 app.log` (or `: > app.log`) instead of `rm app.log`?",
        "options": [
          "Truncating keeps the same inode so the running process immediately frees disk space and keeps writing to the file cleanly",
          "`truncate` compresses the log into `.gz` automatically",
          "`rm` is slower than `truncate` on NVMe drives",
          "`truncate` automatically restarts the owning daemon"
        ],
        "answer": 0,
        "explanation": "Truncating zeroes the file in-place without unlinking the inode, immediately reclaiming disk space while avoiding the 'deleted-but-open' file descriptor trap."
      },
      {
        "id": "d1_12",
        "concept": "Disk, Inodes & File Descriptors",
        "q": "What does the sticky bit (`chmod 1777 /tmp`, shown as `drwxrwxrwt`) enforce on `/tmp`?",
        "options": [
          "Any user can create files in `/tmp`, but only the file's owner, directory owner, or root can delete or rename a file",
          "All files created inside `/tmp` automatically run as root",
          "Files inside `/tmp` cannot be modified after creation",
          "Only root can read files inside `/tmp`"
        ],
        "answer": 0,
        "explanation": "The sticky bit (`+t`) prevents users in shared world-writable directories like `/tmp` from deleting each other's files."
      },
      {
        "id": "d1_13",
        "concept": "systemd, Services & Permissions",
        "q": "You edited `/etc/systemd/system/myapp.service` to add an environment variable. What must you run before restarting the service so systemd picks up the change?",
        "options": [
          "systemctl daemon-reload",
          "systemctl enable --now myapp",
          "service myapp refresh",
          "journalctl --sync"
        ],
        "answer": 0,
        "explanation": "systemd caches unit files in memory. You must run `systemctl daemon-reload` before `systemctl restart myapp` for unit file edits to take effect."
      },
      {
        "id": "d1_14",
        "concept": "systemd, Services & Permissions",
        "q": "Which command displays logs for the `nginx` systemd service from the last 30 minutes in real-time follow mode?",
        "options": [
          "journalctl -u nginx --since \"30 minutes ago\" -f",
          "systemctl logs nginx -t 30m",
          "dmesg -u nginx -f",
          "tail -f /etc/systemd/nginx.log"
        ],
        "answer": 0,
        "explanation": "`journalctl -u <unit>` filters logs by systemd service, `--since` scopes the time window, and `-f` streams live entries."
      },
      {
        "id": "d1_15",
        "concept": "systemd, Services & Permissions",
        "q": "A script file has permissions `-rw-r--r--` (0644). What happens when you try to run `./deploy.sh`?",
        "options": [
          "Permission denied, because the execute (`x`) bit is missing; fix with `chmod +x deploy.sh`",
          "It runs automatically using `/bin/sh`",
          "It runs only if owned by root",
          "It fails with Syntax Error"
        ],
        "answer": 0,
        "explanation": "Direct execution (`./deploy.sh`) requires the execute permission bit (`x`). Running `bash deploy.sh` only needs read (`r`), whereas `./deploy.sh` needs `r+x`."
      },
      {
        "id": "d1_16",
        "concept": "systemd, Services & Permissions",
        "q": "What does setting `Restart=on-failure` and `RestartSec=5` inside a systemd `[Service]` unit block accomplish?",
        "options": [
          "Automatically restarts the process 5 seconds after any non-zero exit code or crash, preventing rapid crash loops",
          "Reboots the entire Linux server after 5 failed logins",
          "Restarts the service every 5 seconds regardless of health",
          "Kills the service if it runs longer than 5 seconds"
        ],
        "answer": 0,
        "explanation": "`Restart=on-failure` ensures systemd recovers crashed services automatically while `RestartSec=5` adds backoff delay."
      },
      {
        "id": "d1_17",
        "concept": "systemd, Services & Permissions",
        "q": "In Linux permissions, what does `chmod 750 /opt/app` grant to User (owner), Group, and Others respectively?",
        "options": [
          "Owner: rwx (7), Group: r-x (5), Others: no access (0)",
          "Owner: rw- (7), Group: r-- (5), Others: --x (0)",
          "Owner: rwx (7), Group: rwx (5), Others: r-- (0)",
          "Owner: r-x (7), Group: rwx (5), Others: no access (0)"
        ],
        "answer": 0,
        "explanation": "Binary weights are Read=4, Write=2, Execute=1. So 7=4+2+1 (rwx), 5=4+1 (r-x), and 0=none (---)."
      },
      {
        "id": "d1_18",
        "concept": "systemd, Services & Permissions",
        "q": "What is the purpose of the `/etc/hosts` file vs `/etc/resolv.conf` in Linux name resolution?",
        "options": [
          "`/etc/hosts` provides static local IP-to-hostname mappings checked before DNS; `/etc/resolv.conf` configures external DNS nameservers and search domains",
          "`/etc/hosts` stores SSH host keys; `/etc/resolv.conf` stores firewall rules",
          "`/etc/resolv.conf` overrides `/etc/hosts` by default on all distributions",
          "Both files are deprecated and unused in containers"
        ],
        "answer": 0,
        "explanation": "Configured by `/etc/nsswitch.conf` (`hosts: files dns`), Linux checks `/etc/hosts` first and falls back to DNS resolvers listed in `/etc/resolv.conf` (which Kubernetes also populates inside pods)."
      },
      {
        "id": "d1_19",
        "concept": "Networking, TCP/IP & DNS",
        "q": "Which modern Linux command quickly lists all listening TCP and UDP sockets along with the PID and process name bound to each port?",
        "options": [
          "ss -tulpn",
          "ip route show",
          "dig +short",
          "traceroute -n"
        ],
        "answer": 0,
        "explanation": "`ss -tulpn` (`-t` TCP, `-u` UDP, `-l` listening, `-p` process, `-n` numeric ports) is the faster modern replacement for `netstat -tulpn`."
      },
      {
        "id": "d1_20",
        "concept": "Networking, TCP/IP & DNS",
        "q": "What is the correct sequence of packets in a standard TCP 3-way handshake?",
        "options": [
          "Client sends SYN -> Server replies SYN-ACK -> Client replies ACK",
          "Client sends ACK -> Server replies SYN -> Client replies FIN",
          "Server sends SYN -> Client replies ACK -> Server replies RST",
          "Client sends HELLO -> Server sends CERT -> Client sends SYN"
        ],
        "answer": 0,
        "explanation": "TCP establishes a reliable connection via SYN -> SYN-ACK -> ACK, synchronizing initial sequence numbers before any HTTP/TLS bytes flow."
      },
      {
        "id": "d1_21",
        "concept": "Networking, TCP/IP & DNS",
        "q": "Your backend service runs on port 3000, bound to `127.0.0.1:3000`. Why can't another EC2 instance or Load Balancer reach it on `<private-ip>:3000` even with Security Group port 3000 open?",
        "options": [
          "Binding to `127.0.0.1` restricts traffic to the loopback interface only; it must bind to `0.0.0.0:3000` (or the private NIC IP)",
          "Port 3000 is reserved for privileged root traffic only",
          "Security Groups block ports below 4000 automatically",
          "TCP requires TLS for non-localhost traffic"
        ],
        "answer": 0,
        "explanation": "`127.0.0.1` accepts connections solely from inside the same host/network namespace. Listening on `0.0.0.0` exposes the port on all network interfaces."
      },
      {
        "id": "d1_22",
        "concept": "Networking, TCP/IP & DNS",
        "q": "Which DNS record type maps a hostname to another canonical hostname (alias), and why can't it typically be placed on a root/apex domain (`cloudwithusman.online`)?",
        "options": [
          "CNAME; RFC DNS rules forbid a CNAME from coexisting with SOA/NS records required at the zone apex (use A/ALIAS/ANAME instead)",
          "MX; MX records only work on subdomains",
          "PTR; PTR records require IPv6",
          "TXT; TXT records cannot store domain names"
        ],
        "answer": 0,
        "explanation": "A CNAME cannot coexist with other records (like NS and SOA) at the zone apex. That's why subdomains use CNAME (`prep.cloudwithusman.online`) while root domains use A or Route 53 Alias records."
      },
      {
        "id": "d1_23",
        "concept": "Networking, TCP/IP & DNS",
        "q": "You run `curl -v https://api.example.com` and see `Connection timed out` vs `Connection refused`. What does each error immediately tell you?",
        "options": [
          "`Connection timed out` means packets are being silently dropped (firewall/SG/routing blackhole); `Connection refused` means the host is reachable and replied with TCP RST because nothing is listening on that port",
          "`Connection refused` means DNS failed; `Connection timed out` means TLS expired",
          "Both errors mean the remote process crashed with OOM",
          "`Connection timed out` only occurs on UDP traffic"
        ],
        "answer": 0,
        "explanation": "Distinguishing DROP (timeout -> check Security Groups, NACLs, route tables) vs RST (refused -> check `ss -tulpn` and app process/port) cuts network debugging time in half."
      },
      {
        "id": "d1_24",
        "concept": "Networking, TCP/IP & DNS",
        "q": "A server has thousands of sockets stuck in `TIME_WAIT` state. What does `TIME_WAIT` represent in TCP?",
        "options": [
          "Normal graceful socket cooldown (~60s) on the side that initiated TCP close, ensuring delayed in-flight packets aren't misrouted to a new connection",
          "A memory leak in the application that requires killing the process",
          "Sockets waiting for DNS resolution to complete",
          "Half-open SYN flood connections from an attacker"
        ],
        "answer": 0,
        "explanation": "`TIME_WAIT` is normal after active close (unlike `CLOSE_WAIT`, which signals an app bug where the application never closed its socket after the peer sent FIN)."
      },
      {
        "id": "d1_25",
        "concept": "HTTP, TLS & Reverse Proxy Debugging",
        "q": "What is the critical difference between HTTP `502 Bad Gateway` and `504 Gateway Timeout` from NGINX or an AWS ALB?",
        "options": [
          "502 means the upstream backend refused/reset the connection or returned an invalid response; 504 means the upstream accepted the connection but failed to reply before the proxy timeout",
          "502 is a client-side authentication error; 504 means the DNS record is missing",
          "502 happens only over HTTP; 504 happens only over HTTPS",
          "502 means rate limit exceeded; 504 means disk full"
        ],
        "answer": 0,
        "explanation": "On 502, check if the upstream app is dead or listening on the wrong port. On 504, check slow DB queries, thread starvation, or `proxy_read_timeout` / ALB idle timeout."
      },
      {
        "id": "d1_26",
        "concept": "HTTP, TLS & Reverse Proxy Debugging",
        "q": "During an HTTPS/TLS handshake, why does the browser use asymmetric cryptography (RSA/ECDSA) first and then switch to symmetric cryptography (AES-GCM)?",
        "options": [
          "Asymmetric crypto verifies server identity and safely exchanges a session key, while symmetric crypto is orders of magnitude faster for encrypting bulk HTTP payload data",
          "Symmetric crypto cannot work over TCP port 443",
          "Asymmetric crypto is only supported on Linux servers",
          "Symmetric keys are published inside the public SSL certificate"
        ],
        "answer": 0,
        "explanation": "TLS combines the trust/key-exchange safety of asymmetric cryptography with the high throughput and low CPU overhead of symmetric encryption for the session."
      },
      {
        "id": "d1_27",
        "concept": "HTTP, TLS & Reverse Proxy Debugging",
        "q": "Which Layer 4 vs Layer 7 Load Balancer distinction is most accurate in production architectures?",
        "options": [
          "Layer 4 (TCP/UDP, e.g., NLB) routes purely by IP/port with ultra-low latency; Layer 7 (HTTP/HTTPS, e.g., ALB/NGINX) inspects headers, cookies, URL paths, and terminates TLS",
          "Layer 4 can route `/api` vs `/static` to different target groups; Layer 7 cannot",
          "Layer 7 does not support SSL/TLS termination",
          "Layer 4 operates at the DNS layer only"
        ],
        "answer": 0,
        "explanation": "L4 load balancers forward packets without inspecting HTTP content; L7 proxies inspect HTTP host/path/headers to do smart routing, WAF filtering, and TLS termination."
      },
      {
        "id": "d1_28",
        "concept": "HTTP, TLS & Reverse Proxy Debugging",
        "q": "Which one-liner extracts the top 5 client IP addresses (column 1) generating HTTP `500` errors in `/var/log/nginx/access.log`?",
        "options": [
          "awk '$9==500 {print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -nr | head -5",
          "grep 500 /var/log/nginx/access.log | wc -l | head -5",
          "sed 's/500/top5/g' /var/log/nginx/access.log",
          "find /var/log/nginx -name 500 | head -5"
        ],
        "answer": 0,
        "explanation": "`awk` filters column 9 == 500 and prints IP (column 1), `sort | uniq -c` counts occurrences, `sort -nr` sorts descending numerically, and `head -5` grabs the top 5."
      },
      {
        "id": "d1_29",
        "concept": "HTTP, TLS & Reverse Proxy Debugging",
        "q": "You want to inspect an SSL certificate's expiry date and Subject Alternative Names (SANs) directly from a Linux terminal. Which command works out of the box?",
        "options": [
          "openssl s_client -connect api.example.com:443 -servername api.example.com </dev/null 2>/dev/null | openssl x509 -noout -dates -text",
          "ssh-keygen -l -f https://api.example.com",
          "dig TXT api.example.com +ssl",
          "ping -c 4 api.example.com:443"
        ],
        "answer": 0,
        "explanation": "`openssl s_client` with `-servername` (crucial for SNI!) piped to `openssl x509 -noout -dates` immediately reveals cert validity and SANs."
      },
      {
        "id": "d1_30",
        "concept": "HTTP, TLS & Reverse Proxy Debugging",
        "q": "Why is `nginx -t && nginx -s reload` preferred over `systemctl restart nginx` in production?",
        "options": [
          "`nginx -t` validates config syntax before applying, and `nginx -s reload` gracefully starts new workers and drains existing connections with zero downtime",
          "`nginx -s reload` clears all Linux kernel TCP sockets immediately",
          "`systemctl restart` does not read `/etc/nginx/conf.d`",
          "`nginx -t` automatically fixes syntax typos in config files"
        ],
        "answer": 0,
        "explanation": "Testing config first prevents bringing down production with a typo, and graceful reload avoids dropping in-flight user requests."
      }
    ]
  },
  "2": {
    "module": "Day 2: AWS Cloud Core (VPC, IAM, EC2, S3, RDS)",
    "questions": [
      {
        "id": "d2_1",
        "concept": "AWS VPC & Subnet Routing",
        "q": "What technically makes an AWS subnet a 'Public Subnet' versus a 'Private Subnet'?",
        "options": [
          "Its associated Route Table has a route (`0.0.0.0/0`) pointing directly to an Internet Gateway (IGW)",
          "Its CIDR block starts with `10.0.0.0/16`",
          "It has an Elastic IP attached to the subnet itself",
          "Its NACL allows port 80 outbound"
        ],
        "answer": 0,
        "explanation": "A subnet is public solely because its route table routes `0.0.0.0/0` to an Internet Gateway (and instances have public IPs). Private subnets route `0.0.0.0/0` to a NAT Gateway (or have no internet route)."
      },
      {
        "id": "d2_2",
        "concept": "AWS VPC & Subnet Routing",
        "q": "In an AWS VPC with subnet CIDR `10.0.1.0/24` (256 total IPs), how many IP addresses are actually usable for EC2/EKS workloads?",
        "options": [
          "251 (AWS reserves 5 IP addresses in every subnet)",
          "254 (standard networking reserves only network & broadcast)",
          "256 (AWS software-defined networking uses all IPs)",
          "240 (AWS reserves 16 IPs for Load Balancers)"
        ],
        "answer": 0,
        "explanation": "AWS reserves 5 IPs per subnet: `.0` (network), `.1` (VPC router), `.2` (DNS server), `.3` (future use), and `.255` (broadcast) — leaving 251 usable IPs in a `/24`."
      },
      {
        "id": "d2_3",
        "concept": "AWS VPC & Subnet Routing",
        "q": "Where must you deploy an AWS NAT Gateway so that EC2/EKS worker nodes in a Private Subnet can download OS patches and Docker images from the internet?",
        "options": [
          "Inside a Public Subnet (with an Elastic IP attached), and add a `0.0.0.0/0 -> nat-gw` entry to the Private Subnet's Route Table",
          "Inside the Private Subnet itself, pointing to the IGW",
          "Attached directly to the RDS database subnet group",
          "Inside an S3 VPC Gateway Endpoint"
        ],
        "answer": 0,
        "explanation": "A NAT Gateway needs a Public Subnet with an EIP and an IGW route so it can translate private outbound traffic to public internet traffic while blocking unsolicited inbound connections."
      },
      {
        "id": "d2_4",
        "concept": "AWS VPC & Subnet Routing",
        "q": "Your EKS pods in private subnets download terabytes of artifacts from Amazon S3 every month, causing huge NAT Gateway data processing bills. What is the best free fix?",
        "options": [
          "Create an S3 VPC Gateway Endpoint and attach it to the private subnet Route Tables",
          "Move the EKS nodes into a Public Subnet",
          "Replace S3 with Amazon EFS",
          "Enable S3 Transfer Acceleration"
        ],
        "answer": 0,
        "explanation": "VPC Gateway Endpoints for S3 and DynamoDB are 100% free, keep traffic private on the AWS backbone, and completely bypass NAT Gateway hourly & per-GB charges."
      },
      {
        "id": "d2_5",
        "concept": "AWS VPC & Subnet Routing",
        "q": "Which statement accurately compares Security Groups (SGs) and Network ACLs (NACLs) in AWS?",
        "options": [
          "SGs are stateful, operate at ENI/instance level, and support ALLOW rules only; NACLs are stateless, operate at Subnet level, and support ALLOW + DENY rules",
          "SGs are stateless and block specific abusive IPs; NACLs are stateful",
          "NACLs apply only to EC2; SGs apply only to Load Balancers",
          "Both evaluate rules strictly in numerical order from lowest to highest"
        ],
        "answer": 0,
        "explanation": "Because NACLs are stateless, you must allow return ephemeral ports (1024–65535) explicitly. Because SGs only have ALLOW rules, use NACLs (or AWS WAF) to explicitly DENY a rogue IP."
      },
      {
        "id": "d2_6",
        "concept": "AWS VPC & Subnet Routing",
        "q": "VPC A is peered with VPC B, and VPC B is peered with VPC C. Can an EC2 instance in VPC A reach a database in VPC C through VPC B?",
        "options": [
          "No — VPC Peering is non-transitive; you need direct A-to-C peering or an AWS Transit Gateway",
          "Yes — AWS automatically enables transitive routing via BGP",
          "Yes — if all three VPCs are in the same AWS Region",
          "Only if an Internet Gateway is attached to VPC B"
        ],
        "answer": 0,
        "explanation": "VPC Peering never supports transitive routing. For hub-and-spoke connectivity across many VPCs, use AWS Transit Gateway."
      },
      {
        "id": "d2_7",
        "concept": "AWS IAM, Policies & STS",
        "q": "An IAM Role has Policy A explicitly ALLOWING `s3:GetObject` on all buckets, and Policy B explicitly DENYING `s3:*` on `prod-finance-bucket`. What happens when the role reads `prod-finance-bucket`?",
        "options": [
          "Access is DENIED — an explicit Deny always overrides any Allow in IAM evaluation logic",
          "Access is ALLOWED because Policy A is broader",
          "Access is ALLOWED if the request uses STS temporary credentials",
          "AWS evaluates whichever policy was attached most recently"
        ],
        "answer": 0,
        "explanation": "IAM policy evaluation follows: Explicit Deny > Explicit Allow > Implicit Deny (default)."
      },
      {
        "id": "d2_8",
        "concept": "AWS IAM, Policies & STS",
        "q": "Why should an EC2 instance or EKS workload use an IAM Role instead of hardcoded IAM User Access Keys (`AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY`)?",
        "options": [
          "IAM Roles issue short-lived, automatically rotated temporary STS credentials with zero static secrets stored in code or environment variables",
          "IAM Roles have unlimited API rate limits compared to IAM Users",
          "IAM Users cannot access S3 or RDS from inside a VPC",
          "IAM Roles are required to attach Elastic IPs"
        ],
        "answer": 0,
        "explanation": "Static keys never expire unless manually rotated and are a top cause of cloud breaches when leaked into Git repos or logs. IAM Roles + STS auto-rotate short-lived tokens."
      },
      {
        "id": "d2_9",
        "concept": "AWS IAM, Policies & STS",
        "q": "What are the two mandatory policy components of every IAM Role?",
        "options": [
          "Trust Policy (WHO can assume the role) and Permissions Policy (WHAT actions the role can perform)",
          "Bucket Policy and KMS Key Policy",
          "Inline Policy and Organization SCP",
          "Security Group Policy and Route Table Policy"
        ],
        "answer": 0,
        "explanation": "If `sts:AssumeRole` fails, inspect the Trust Policy (`Principal` + conditions). If assuming succeeds but API calls fail with AccessDenied, inspect the Permissions Policy."
      },
      {
        "id": "d2_10",
        "concept": "AWS IAM, Policies & STS",
        "q": "Why is EC2 Instance Metadata Service v2 (IMDSv2) strongly preferred over IMDSv1 in production?",
        "options": [
          "IMDSv2 requires session-oriented PUT requests with a custom header & TTL token, neutralizing SSRF attacks from stealing IAM role credentials",
          "IMDSv2 encrypts the EBS root volume automatically",
          "IMDSv1 does not work in private subnets",
          "IMDSv2 removes the need for Security Groups"
        ],
        "answer": 0,
        "explanation": "With IMDSv1, a simple SSRF GET to `169.254.169.254/latest/meta-data/iam/security-credentials/` can leak temporary IAM keys. IMDSv2 enforces a PUT token handshake and hop limit."
      },
      {
        "id": "d2_11",
        "concept": "AWS IAM, Policies & STS",
        "q": "How does an IAM Role in AWS Account A securely grant access to a CI/CD runner or engineer in AWS Account B?",
        "options": [
          "Account A's Role Trust Policy trusts Account B's principal, and Account B calls `sts:AssumeRole` to receive temporary credentials",
          "Share Account A's root user password via Secrets Manager",
          "Attach Account B's Security Group to Account A's IAM User",
          "Enable VPC Peering between IAM global endpoints"
        ],
        "answer": 0,
        "explanation": "Cross-account access uses STS `AssumeRole`: the trusting account grants trust in the Role's Trust Policy, and the calling principal needs `sts:AssumeRole` permission."
      },
      {
        "id": "d2_12",
        "concept": "AWS IAM, Policies & STS",
        "q": "What is the role of AWS CloudTrail compared to Amazon CloudWatch?",
        "options": [
          "CloudTrail audits WHO made which AWS API/control-plane calls (governance/security); CloudWatch collects metrics, application logs, and alarms (observability)",
          "CloudTrail monitors CPU and memory inside EC2; CloudWatch audits IAM logins",
          "CloudTrail replaces Prometheus; CloudWatch replaces Terraform",
          "Both perform identical log storage for S3 buckets"
        ],
        "answer": 0,
        "explanation": "When someone asks 'Who deleted the Security Group rule at 2 AM?', check CloudTrail. When asking 'Why did EC2 CPU spike at 2 AM?', check CloudWatch."
      },
      {
        "id": "d2_13",
        "concept": "EC2, ALB & Auto Scaling",
        "q": "You stop and start a normal EBS-backed EC2 instance (without an Elastic IP). What happens to its IP addresses and EBS data?",
        "options": [
          "Private IP and EBS volume data persist; the auto-assigned Public IPv4 address changes",
          "Both Private IP and EBS data are wiped clean",
          "Public IP stays the same; Private IP changes",
          "EBS data is moved to S3 Glacier automatically"
        ],
        "answer": 0,
        "explanation": "Stopping/starting an EC2 releases its ephemeral public IP (unless an Elastic IP is attached), while its Private IP and EBS volumes remain intact."
      },
      {
        "id": "d2_14",
        "concept": "EC2, ALB & Auto Scaling",
        "q": "When should you choose an AWS Network Load Balancer (NLB) over an Application Load Balancer (ALB)?",
        "options": [
          "When you need static IP addresses per AZ, extreme ultra-low latency (millions of RPS), or non-HTTP TCP/UDP/TLS passthrough traffic",
          "When you need HTTP path-based routing (`/api` vs `/admin`) and AWS WAF integration",
          "When you want to save money on small web apps",
          "When routing directly to AWS Lambda functions"
        ],
        "answer": 0,
        "explanation": "ALB works at Layer 7 (HTTP/HTTPS, path/host routing, WAF, Lambda targets). NLB works at Layer 4 (static EIPs, preserves source IP natively, TCP/UDP, ultra-low latency)."
      },
      {
        "id": "d2_15",
        "concept": "EC2, ALB & Auto Scaling",
        "q": "An ALB target group marks all EC2/EKS backend targets as `Unhealthy` even though the app runs fine on port 8080. What are the top two things to verify first?",
        "options": [
          "1) Backend Security Group allows inbound port 8080 from the ALB's Security Group, and 2) the Health Check path (e.g., `/health`) returns HTTP 200 (not 301/401)",
          "1) The EC2 has a Public IP, and 2) Route 53 TTL is set to 60s",
          "1) CloudFront is enabled, and 2) EBS encryption is off",
          "1) IAM Role has S3 read access, and 2) NACL blocks port 22"
        ],
        "answer": 0,
        "explanation": "90% of ALB Unhealthy target issues come from SG mismatch between ALB and target, or the health check endpoint returning a 302 redirect/401 auth error instead of 200."
      },
      {
        "id": "d2_16",
        "concept": "EC2, ALB & Auto Scaling",
        "q": "Why can't you directly attach an existing EBS volume in `ap-south-1a` to an EC2 instance running in `ap-south-1b`?",
        "options": [
          "EBS volumes are Availability-Zone-scoped; to move across AZs you must create an EBS Snapshot (stored in S3) and create a new volume in `ap-south-1b`",
          "EBS volumes are global and attach across any region automatically",
          "You only need to open port 2049 in the Security Group",
          "EBS volumes can only attach to `t3` instances"
        ],
        "answer": 0,
        "explanation": "EBS is AZ-bound (use EFS if you need multi-AZ shared POSIX storage across EC2/EKS nodes in different AZs)."
      },
      {
        "id": "d2_17",
        "concept": "EC2, ALB & Auto Scaling",
        "q": "What is the main risk of running stateless EKS worker nodes or batch workers on AWS EC2 Spot Instances, and how do you mitigate it?",
        "options": [
          "AWS can reclaim Spot instances with a 2-minute interruption notice; mitigate by diversifying across multiple instance types/AZs and using graceful pod draining (Node Termination Handler / Karpenter)",
          "Spot instances have slower CPUs than On-Demand instances",
          "Spot instances cannot join private subnets",
          "Spot instances do not support EBS volumes"
        ],
        "answer": 0,
        "explanation": "Spot saves up to 70–90% for stateless workloads, provided you diversify instance pools and handle the 2-minute interruption notice gracefully."
      },
      {
        "id": "d2_18",
        "concept": "EC2, ALB & Auto Scaling",
        "q": "What does 'Cross-Zone Load Balancing' on an AWS Load Balancer prevent?",
        "options": [
          "Uneven traffic distribution when Availability Zones have an unequal number of healthy backend targets",
          "Cross-region DNS failover delays",
          "SQL injection attacks on public endpoints",
          "NAT Gateway data transfer charges"
        ],
        "answer": 0,
        "explanation": "Without cross-zone load balancing, each AZ's LB node only routes to targets in its own AZ—so if AZ-a has 2 pods and AZ-b has 8 pods, AZ-a's pods get 4x the traffic."
      },
      {
        "id": "d2_19",
        "concept": "Amazon S3 & AWS Amplify",
        "q": "What is the current consistency model of Amazon S3 for PUTs, overwrites, and DELETEs?",
        "options": [
          "Strong read-after-write consistency for all PUTs, overwrites, DELETEs, and LIST operations automatically at no extra cost",
          "Eventual consistency for overwrites and deletes only",
          "Strong consistency only when S3 Versioning is enabled",
          "Eventual consistency unless using S3 Express One Zone"
        ],
        "answer": 0,
        "explanation": "Since December 2020, Amazon S3 provides strong read-after-write consistency for all new objects, overwrites, and deletes globally."
      },
      {
        "id": "d2_20",
        "concept": "Amazon S3 & AWS Amplify",
        "q": "How do you securely serve static React/Next.js assets from a PRIVATE Amazon S3 bucket via CloudFront without making the S3 bucket public?",
        "options": [
          "Keep S3 Block Public Access ON and configure CloudFront Origin Access Control (OAC) with a bucket policy granting read access only to that CloudFront distribution",
          "Make the S3 bucket world-readable and hide the bucket name",
          "Put an Application Load Balancer in front of S3",
          "Embed IAM User keys inside the React JavaScript bundle"
        ],
        "answer": 0,
        "explanation": "Origin Access Control (OAC, successor to OAI) ensures users can only fetch objects via CloudFront HTTPS while the S3 bucket stays 100% private."
      },
      {
        "id": "d2_21",
        "concept": "Amazon S3 & AWS Amplify",
        "q": "You enabled S3 Versioning on a bucket storing Terraform state files. What happens when someone accidentally runs `aws s3 rm` on a state file without specifying a Version ID?",
        "options": [
          "S3 inserts a Delete Marker instead of permanently erasing the object; removing the Delete Marker instantly restores the prior version",
          "The object and all historical versions are permanently destroyed",
          "S3 moves the file to Glacier Deep Archive for 90 days",
          "AWS blocks the delete with a 403 error"
        ],
        "answer": 0,
        "explanation": "Versioning protects against accidental deletes and overwrites by keeping noncurrent versions intact behind a reversible Delete Marker."
      },
      {
        "id": "d2_22",
        "concept": "Amazon S3 & AWS Amplify",
        "q": "When explaining your Mars Track experience hosting 20+ React/Next.js apps on AWS Amplify, what is the primary operational benefit of Amplify Hosting over managing 20 separate EC2/NGINX servers?",
        "options": [
          "Git-connected automated CI/CD builds, atomic deployments, PR previews, managed CloudFront CDN, and free auto-renewed SSL certificates with zero server patching",
          "Amplify runs Kubernetes pods inside your VPC automatically",
          "Amplify replaces RDS PostgreSQL databases",
          "Amplify allows SSH root access into CloudFront edge nodes"
        ],
        "answer": 0,
        "explanation": "Amplify eliminates boilerplate frontend infra (S3+CloudFront+ACM+CI pipelines), letting a small DevOps team manage 20+ web apps cleanly."
      },
      {
        "id": "d2_23",
        "concept": "Amazon S3 & AWS Amplify",
        "q": "How can a backend API let an end-user upload a 500 MB file directly to a private S3 bucket without routing the 500 MB stream through your Node.js/EKS server?",
        "options": [
          "Generate a time-limited S3 Pre-Signed URL on the backend and let the browser PUT the file directly to S3",
          "Give the browser temporary root credentials",
          "Open the S3 bucket to `Principal: *` for 5 minutes",
          "Base64-encode the file into an HTTP query string"
        ],
        "answer": 0,
        "explanation": "Pre-signed URLs offload heavy upload/download bandwidth directly to S3 while enforcing exact object key, content-type, and short expiration times."
      },
      {
        "id": "d2_24",
        "concept": "Amazon S3 & AWS Amplify",
        "q": "Which S3 storage class automatically moves objects with unpredictable access patterns between frequent and infrequent tiers without retrieval fees?",
        "options": [
          "S3 Intelligent-Tiering",
          "S3 Glacier Deep Archive",
          "S3 One Zone-IA",
          "S3 Standard-IA"
        ],
        "answer": 0,
        "explanation": "S3 Intelligent-Tiering charges a tiny per-object monitoring fee and automatically optimizes costs with zero retrieval fees when access patterns are unknown."
      },
      {
        "id": "d2_25",
        "concept": "Amazon RDS & Database HA",
        "q": "What is the exact architectural difference between an Amazon RDS Multi-AZ deployment and an RDS Read Replica?",
        "options": [
          "Multi-AZ uses SYNCHRONOUS replication to a standby in another AZ for High Availability/automatic failover (cannot serve reads); Read Replicas use ASYNCHRONOUS replication for scaling read traffic",
          "Multi-AZ scales read traffic; Read Replicas provide automatic failover with zero data loss",
          "Multi-AZ works across different AWS Regions only; Read Replicas only work in the same AZ",
          "Both use synchronous replication and share the same endpoint"
        ],
        "answer": 0,
        "explanation": "Interviews love this distinction: Multi-AZ = High Availability (sync standby, auto DNS failover ~60s). Read Replica = Read Scaling / DR (async, separate read endpoint)."
      },
      {
        "id": "d2_26",
        "concept": "Amazon RDS & Database HA",
        "q": "During an RDS Multi-AZ automatic failover, why does your application NOT need to change its database connection string?",
        "options": [
          "RDS automatically updates the CNAME DNS record of the RDS writer endpoint to point to the newly promoted standby instance",
          "RDS moves the physical Elastic IP between AZs",
          "The application connects to an S3 bucket instead",
          "RDS uses Anycast routing across regions"
        ],
        "answer": 0,
        "explanation": "Because RDS flips the writer DNS endpoint (low TTL), applications only need sensible connection pooling/retry logic and must not cache DNS forever."
      },
      {
        "id": "d2_27",
        "concept": "Amazon RDS & Database HA",
        "q": "Your serverless Lambda functions or auto-scaling EKS microservices suddenly exhaust `max_connections` on RDS PostgreSQL during traffic spikes. Which AWS managed service solves this?",
        "options": [
          "Amazon RDS Proxy (pools and shares database connections and speeds up failover)",
          "Amazon Route 53",
          "AWS Direct Connect",
          "Amazon Elastic Transcoder"
        ],
        "answer": 0,
        "explanation": "RDS Proxy multiplexes thousands of short-lived app connections into a controlled pool of DB connections and reduces failover disruption by up to 66%."
      },
      {
        "id": "d2_28",
        "concept": "Amazon RDS & Database HA",
        "q": "You want to place an Amazon RDS database securely inside your VPC. Which subnet and configuration should you use?",
        "options": [
          "Private subnets across at least 2 AZs (DB Subnet Group), `PubliclyAccessible = false`, and a Security Group allowing port 5432/3306 ONLY from the App/EKS Security Group",
          "Public subnet with `0.0.0.0/0` allowed on port 5432 and a strong password",
          "A single private subnet in 1 AZ",
          "Inside the same subnet as the Internet Gateway"
        ],
        "answer": 0,
        "explanation": "Referencing the App Security Group ID (instead of wide CIDR ranges) inside the RDS Security Group enforces tight zero-trust isolation even as EKS nodes scale."
      },
      {
        "id": "d2_29",
        "concept": "Amazon RDS & Database HA",
        "q": "Which AWS service automatically rotates RDS database credentials on a schedule (e.g., every 30 days) using a Lambda rotation function?",
        "options": [
          "AWS Secrets Manager",
          "AWS Systems Manager Session Manager",
          "AWS KMS directly",
          "Amazon Inspector"
        ],
        "answer": 0,
        "explanation": "Secrets Manager natively integrates with RDS for automated password rotation (unlike SSM Parameter Store Standard, which is free for config/secrets but lacks built-in rotation)."
      },
      {
        "id": "d2_30",
        "concept": "Amazon RDS & Database HA",
        "q": "How does RDS Point-in-Time Recovery (PITR) let you restore a database to an exact second (e.g., 10 seconds before an accidental `DROP TABLE`)?",
        "options": [
          "By combining the latest automated daily snapshot with continuous transaction log backups (WAL/binlogs) archived to S3 every ~5 minutes",
          "By taking a full EBS snapshot every second",
          "By replaying CloudTrail API calls",
          "By rolling back Terraform state"
        ],
        "answer": 0,
        "explanation": "Automated backups + continuous transaction logs stored in S3 allow restoring a brand-new RDS instance to any second within your backup retention window."
      }
    ]
  },
  "3": {
    "module": "Day 3: Docker & Container Internals",
    "questions": [
      {
        "id": "d3_1",
        "concept": "Docker Architecture & Kernel Internals",
        "q": "What is the exact runtime call chain under the hood when you execute `docker run nginx` on modern Linux?",
        "options": [
          "Docker CLI -> dockerd -> containerd -> containerd-shim -> runc (creates namespaces/cgroups & spawns container process)",
          "Docker CLI -> VirtualBox -> QEMU -> Linux Guest OS -> nginx",
          "Docker CLI -> kubelet -> systemd -> nginx",
          "Docker CLI -> runc -> dockerd -> iptables"
        ],
        "answer": 0,
        "explanation": "`dockerd` delegates container lifecycle to `containerd`, which spawns a `containerd-shim` per container and invokes `runc` (OCI runtime) to configure kernel namespaces/cgroups and start the process."
      },
      {
        "id": "d3_2",
        "concept": "Docker Architecture & Kernel Internals",
        "q": "Which two Linux kernel features provide container isolation and resource throttling respectively?",
        "options": [
          "Namespaces (isolation of PID, NET, MNT, UTS, IPC, USER) and cgroups (limits on CPU, RAM, I/O)",
          "iptables (isolation) and systemd (resource limits)",
          "SELinux (filesystem layers) and cron (CPU limits)",
          "Hypervisors (isolation) and OverlayFS (RAM limits)"
        ],
        "answer": 0,
        "explanation": "Remember the golden rule: Namespaces control what a container can SEE; cgroups control what a container can USE."
      },
      {
        "id": "d3_3",
        "concept": "Docker Architecture & Kernel Internals",
        "q": "Why does `containerd-shim` exist between `containerd` and the running container process?",
        "options": [
          "It allows `runc` to exit after spawning the container and keeps containers running even if `dockerd` or `containerd` restarts/upgrades",
          "It translates Windows binaries into Linux binaries",
          "It acts as an HTTP reverse proxy for container ports",
          "It encrypts Docker Hub passwords"
        ],
        "answer": 0,
        "explanation": "Because the shim stays as the lightweight parent holding stdio pipes and exit codes, daemon restarts don't kill running production containers."
      },
      {
        "id": "d3_4",
        "concept": "Docker Architecture & Kernel Internals",
        "q": "How does Docker's OverlayFS (Union Filesystem) allow 20 containers started from the same 500 MB image to consume almost no extra disk space?",
        "options": [
          "All 20 containers share the read-only image layers (`lowerdir`) and each gets only a tiny thin writable Copy-on-Write layer (`upperdir`) for modified files",
          "Docker compresses all 20 full copies into RAM",
          "Docker streams the image live from Docker Hub on every read",
          "OverlayFS deletes unused binaries after startup"
        ],
        "answer": 0,
        "explanation": "Image layers are immutable and shared via Copy-on-Write (CoW); disk is only consumed when a container creates or modifies a file in its writable layer."
      },
      {
        "id": "d3_5",
        "concept": "Docker Architecture & Kernel Internals",
        "q": "Why is running an application directly as PID 1 via `CMD [\"node\", \"server.js\"]` vs shell form `CMD node server.js` important during graceful shutdown?",
        "options": [
          "Exec form (`[\"node\", \"server.js\"]`) runs Node directly as PID 1 so it receives `SIGTERM` from `docker stop`; shell form wraps it in `/bin/sh -c`, which often fails to forward `SIGTERM`, causing a 10s delay then `SIGKILL`",
          "Shell form runs faster and uses less RAM",
          "Exec form disables environment variable substitution and breaks networking",
          "Both forms handle SIGTERM identically"
        ],
        "answer": 0,
        "explanation": "Always prefer Exec (JSON array) form so your app receives SIGTERM cleanly and drains in-flight connections instead of hanging for 10 seconds until SIGKILL."
      },
      {
        "id": "d3_6",
        "concept": "Docker Architecture & Kernel Internals",
        "q": "Can a standard Linux Docker container run natively on a Windows host kernel without any Linux VM?",
        "options": [
          "No — containers share the host OS kernel, so Docker Desktop on Windows runs a lightweight Linux VM (WSL 2 / Hyper-V) underneath to host Linux containers",
          "Yes — Windows kernel natively executes ELF Linux syscalls",
          "Yes — as long as you use `alpine` base images",
          "No — Docker cannot run on Windows at all"
        ],
        "answer": 0,
        "explanation": "Containers share the host kernel; running Linux containers on Windows or macOS requires a lightweight Linux VM (WSL2 on Windows)."
      },
      {
        "id": "d3_7",
        "concept": "Dockerfile Optimization & Layer Caching",
        "q": "In a Node.js Dockerfile, why should you `COPY package*.json ./` and `RUN npm ci` BEFORE `COPY . .`?",
        "options": [
          "To maximize Docker build layer caching — changing source code won't invalidate the slow `npm ci` dependency layer unless `package.json` changes",
          "Because `npm ci` deletes source code if copied first",
          "Docker forbids `COPY . .` before any `RUN` instruction",
          "It reduces the number of layers in the final image"
        ],
        "answer": 0,
        "explanation": "Docker invalidates the cache for a layer and every subsequent layer as soon as a copied file changes. Ordering least-frequently-changed instructions first slashes CI build times."
      },
      {
        "id": "d3_8",
        "concept": "Dockerfile Optimization & Layer Caching",
        "q": "How does a Multi-Stage Dockerfile dramatically shrink production image size and reduce CVEs?",
        "options": [
          "Stage 1 compiles/builds the app using heavy SDK/build tools; Stage 2 copies ONLY the compiled artifact into a minimal runtime image (e.g., `alpine` or `distroless`), leaving compilers/source behind",
          "It zips all layers into a single `.tar.gz` at runtime",
          "It runs two containers simultaneously in production",
          "It disables image layer checksums"
        ],
        "answer": 0,
        "explanation": "Multi-stage builds routinely cut Node/Go/Java images from 1 GB+ down to 20–120 MB and eliminate shells/compilers that attackers exploit."
      },
      {
        "id": "d3_9",
        "concept": "Dockerfile Optimization & Layer Caching",
        "q": "What is the exact difference between `COPY` and `ADD` in a Dockerfile, and which is preferred?",
        "options": [
          "`COPY` simply copies local files/folders transparently (preferred); `ADD` also auto-extracts local tarballs and can fetch remote URLs, adding unpredictability",
          "`ADD` is faster and caches better than `COPY`",
          "`COPY` cannot copy directories recursively",
          "`ADD` automatically sets non-root file ownership"
        ],
        "answer": 0,
        "explanation": "Best practice is to always use `COPY` unless you explicitly need automatic local tarball extraction."
      },
      {
        "id": "d3_10",
        "concept": "Dockerfile Optimization & Layer Caching",
        "q": "What is the difference between `ENTRYPOINT` and `CMD` when both are specified in a Dockerfile?",
        "options": [
          "`ENTRYPOINT` sets the fixed main executable, while `CMD` supplies default arguments that can be easily overridden at `docker run <image> <args>`",
          "`CMD` runs at build time; `ENTRYPOINT` runs at runtime",
          "`ENTRYPOINT` is ignored whenever `CMD` is present",
          "`CMD` can only run shell scripts; `ENTRYPOINT` only runs binaries"
        ],
        "answer": 0,
        "explanation": "Combining `ENTRYPOINT [\"python3\", \"app.py\"]` with `CMD [\"--port\", \"8000\"]` lets users override flags cleanly without replacing the executable."
      },
      {
        "id": "d3_11",
        "concept": "Dockerfile Optimization & Layer Caching",
        "q": "Why does running `RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*` in ONE `RUN` instruction beat splitting it into three `RUN` lines?",
        "options": [
          "1) Avoids stale `apt-get update` cache bugs, and 2) deleting temp files in a separate later `RUN` layer does NOT shrink the image because the earlier layer still holds those deleted bytes!",
          "Docker only allows 5 `RUN` instructions per Dockerfile",
          "Splitting `RUN` lines breaks multi-stage builds",
          "Combining them runs commands in parallel"
        ],
        "answer": 0,
        "explanation": "Because image layers are immutable, `rm` in a later layer only writes a whiteout marker — the deleted data still bloats the image unless cleaned in the SAME `RUN` step."
      },
      {
        "id": "d3_12",
        "concept": "Dockerfile Optimization & Layer Caching",
        "q": "Why is a `.dockerignore` file essential in production CI/CD pipelines?",
        "options": [
          "It prevents sending `.git`, `node_modules`, `.env` secrets, and build artifacts into the Docker build context — speeding up builds and preventing accidental secret leaks into image layers",
          "It hides the Dockerfile from GitHub",
          "It stops Docker from downloading base images",
          "It ignores failed `RUN` exit codes"
        ],
        "answer": 0,
        "explanation": "Without `.dockerignore`, `COPY . .` can bake `.env` credentials and massive local `node_modules` directly into the pushed container image."
      },
      {
        "id": "d3_13",
        "concept": "Docker Networking",
        "q": "What is a major advantage of a **user-defined bridge network** (`docker network create app-net`) over the default `bridge` (`docker0`) network?",
        "options": [
          "User-defined bridge networks provide built-in automatic DNS resolution by container name (`http://backend:3000`) and better network isolation",
          "Default bridge networks do not allow outbound internet access",
          "User-defined bridge networks bypass the Linux kernel completely",
          "Default bridge networks only support UDP"
        ],
        "answer": 0,
        "explanation": "On the default `bridge`, containers can only talk by IP (unless using legacy `--link`). User-defined bridge networks include Docker's embedded DNS server (`127.0.0.11`)."
      },
      {
        "id": "d3_14",
        "concept": "Docker Networking",
        "q": "When you run a container with `--network host` on Linux, what happens to port mapping (`-p 8080:80`)?",
        "options": [
          "The container shares the host's network namespace directly (no NAT overhead), so `-p` flags are ignored and the app binds directly to host ports",
          "Docker maps port 8080 to a random high port",
          "The container loses access to localhost",
          "The container gets its own VPC Elastic IP"
        ],
        "answer": 0,
        "explanation": "`host` networking eliminates virtual ethernet/NAT latency (useful for high-throughput proxies/monitoring agents), at the cost of network isolation and port collisions."
      },
      {
        "id": "d3_15",
        "concept": "Docker Networking",
        "q": "What does `-p 127.0.0.1:5432:5432` do differently than `-p 5432:5432`?",
        "options": [
          "It binds port 5432 strictly to the host's loopback interface so external traffic cannot reach the database directly, whereas `-p 5432:5432` exposes it on `0.0.0.0` (often bypassing UFW rules!)",
          "It maps container port 5432 to host port 127",
          "It restricts the container from accessing the internet",
          "There is no difference"
        ],
        "answer": 0,
        "explanation": "Docker modifies iptables directly when publishing on `0.0.0.0`, which can accidentally expose ports past UFW! Binding to `127.0.0.1` keeps internal services local."
      },
      {
        "id": "d3_16",
        "concept": "Docker Networking",
        "q": "In Docker Compose, Container A wants to reach Container B (service name `redis`, port `6379`). What hostname should Container A connect to?",
        "options": [
          "`redis:6379` (Docker Compose auto-creates a user-defined bridge network with DNS matching service names)",
          "`localhost:6379`",
          "`127.0.0.1:6379`",
          "`host.docker.internal:6379`"
        ],
        "answer": 0,
        "explanation": "Each container has its own `localhost` (network namespace). Inside a Compose stack, containers talk via their Compose service name (`redis:6379`)."
      },
      {
        "id": "d3_17",
        "concept": "Docker Networking",
        "q": "What is the purpose of Docker's `none` network driver (`--network none`)?",
        "options": [
          "Completely disables all networking except the loopback (`lo`) interface — ideal for high-security offline batch/crypto jobs",
          "Connects the container to all available networks",
          "Disables DNS only while keeping raw IP routing",
          "Creates a multi-host VXLAN overlay"
        ],
        "answer": 0,
        "explanation": "`--network none` isolates sensitive batch workloads that only process mounted input/output files and should never touch a network."
      },
      {
        "id": "d3_18",
        "concept": "Docker Networking",
        "q": "How does Docker route traffic from an external client hitting host port `80` into a container running on a bridge network at `172.17.0.2:8080`?",
        "options": [
          "Through Linux `iptables` NAT (DNAT) rules + a virtual ethernet (`veth`) pair connecting the host bridge (`docker0`) to the container's network namespace",
          "By running an embedded Apache HTTP server inside `dockerd`",
          "Through an AWS Application Load Balancer",
          "Via Unix domain sockets in `/var/run/docker.sock`"
        ],
        "answer": 0,
        "explanation": "Docker wires containers via `veth` pairs attached to a Linux bridge and programs netfilter/iptables DNAT/MASQUERADE rules for port forwarding and outbound NAT."
      },
      {
        "id": "d3_19",
        "concept": "Docker Volumes & Persistence",
        "q": "Compare Named Volumes (`-v pgdata:/var/lib/postgresql/data`) vs Bind Mounts (`-v ./src:/app/src`). When is each preferred?",
        "options": [
          "Named Volumes are managed by Docker and preferred for production stateful data/backups; Bind Mounts map a specific host directory and are ideal for local dev live-reloading",
          "Bind Mounts are more portable and work better on Docker Swarm/cloud; Named Volumes are dev-only",
          "Named Volumes are erased automatically whenever a container stops",
          "Bind Mounts store data inside RAM (`tmpfs`)"
        ],
        "answer": 0,
        "explanation": "Named volumes decouple data from host directory structure, survive `docker rm`, and support volume drivers. Bind mounts are great for live source-code editing during development."
      },
      {
        "id": "d3_20",
        "concept": "Docker Volumes & Persistence",
        "q": "Where is data written when you mount a `tmpfs` mount (`--tmpfs /app/secrets`) inside a Linux container?",
        "options": [
          "Strictly in the host's volatile RAM — never persisted to disk or the container's writable layer, and wiped immediately when the container stops",
          "Inside `/var/lib/docker/volumes`",
          "Inside an encrypted S3 bucket",
          "Inside the container image's `lowerdir`"
        ],
        "answer": 0,
        "explanation": "`tmpfs` keeps sensitive runtime secrets or high-speed scratch files purely in memory so they never touch persistent storage."
      },
      {
        "id": "d3_21",
        "concept": "Docker Volumes & Persistence",
        "q": "Your Docker host's `/var/lib/docker` partition hits 98% disk usage on a CI build agent. Which command safely reclaims stopped containers, dangling images, unused networks, and build cache?",
        "options": [
          "docker system prune -af (optionally `--filter until=24h`)",
          "rm -rf /var/lib/docker/overlay2/*",
          "docker restart --clean",
          "docker images --delete"
        ],
        "answer": 0,
        "explanation": "Never manually `rm -rf /var/lib/docker/overlay2` (corrupts daemon metadata). Use `docker system prune` and `docker builder prune` safely."
      },
      {
        "id": "d3_22",
        "concept": "Docker Volumes & Persistence",
        "q": "Why does `docker volume prune` NOT delete volumes attached to a **stopped** (exited) container?",
        "options": [
          "Because Docker still considers a volume referenced by any existing container (running or stopped) as 'in use' to prevent accidental data loss",
          "Because Docker volumes can only be deleted after rebooting Linux",
          "Because `prune` only deletes Bind Mounts",
          "Because stopped containers lock the filesystem with `flock`"
        ],
        "answer": 0,
        "explanation": "You must remove the stopped container (`docker rm`) before its referenced volume becomes eligible for `docker volume prune`."
      },
      {
        "id": "d3_23",
        "concept": "Docker Volumes & Persistence",
        "q": "What happens to a database's files if you run a PostgreSQL container WITHOUT any volume/mount and later recreate the container with an upgraded image?",
        "options": [
          "All database data written inside the old container's writable layer is permanently lost when the old container is removed",
          "Docker automatically migrates the writable layer to the new container",
          "The data is saved inside the Docker image tag",
          "PostgreSQL automatically backs up to `/tmp`"
        ],
        "answer": 0,
        "explanation": "Container writable layers are ephemeral and tightly coupled to the container lifecycle. Stateful data must always live in Volumes or managed external DBs like RDS."
      },
      {
        "id": "d3_24",
        "concept": "Docker Volumes & Persistence",
        "q": "How do you prevent huge JSON container stdout logs from silently filling up an EC2 instance's disk over weeks?",
        "options": [
          "Configure Docker daemon log rotation (`max-size` and `max-file`) in `/etc/docker/daemon.json`",
          "Run containers with `-d` detached mode",
          "Disable `stdout` in Linux",
          "Use Alpine base images"
        ],
        "answer": 0,
        "explanation": "By default Docker's `json-file` log driver has NO size limit! Setting `{\"log-opts\": {\"max-size\": \"10m\", \"max-file\": \"3\"}}` in `/etc/docker/daemon.json` prevents disk outages."
      },
      {
        "id": "d3_25",
        "concept": "Container Security & Debugging",
        "q": "Why is adding a non-root `USER appuser` instruction in your Dockerfile a critical security requirement?",
        "options": [
          "By default containers run as UID 0 (`root`); if an attacker escapes the container or mounts a host path, running as a non-root user drastically limits blast radius",
          "Root containers cannot expose ports above 1024",
          "Kubernetes refuses to pull images without a `USER` line",
          "Non-root containers use 50% less memory"
        ],
        "answer": 0,
        "explanation": "Container root is UID 0 on the shared host kernel. Running as non-root (`USER 1001`) plus dropping Linux capabilities is baseline container hardening."
      },
      {
        "id": "d3_26",
        "concept": "Container Security & Debugging",
        "q": "Why is mounting `/var/run/docker.sock` inside a container (e.g., Jenkins agent) considered almost equivalent to giving that container full root access to the host machine?",
        "options": [
          "Any process able to talk to `docker.sock` can spawn a new `--privileged` container mounting the host's `/` filesystem and take full root control of the host",
          "Because `docker.sock` stores the host's SSH private key",
          "Because `docker.sock` exposes the AWS IAM password",
          "Because it disables container networking"
        ],
        "answer": 0,
        "explanation": "In modern CI/CD on Kubernetes, prefer rootless builders like Kaniko or Buildah instead of mounting host `docker.sock`."
      },
      {
        "id": "d3_27",
        "concept": "Container Security & Debugging",
        "q": "A container starts and exits immediately with status `Exited (0)` or `Exited (1)`. What is the fastest sequence to inspect why it exited?",
        "options": [
          "`docker ps -a` (get container ID & exit code) -> `docker logs <id>` -> `docker inspect <id>` (check State/OOMKilled/Env/Cmd)",
          "`docker exec -it <id> sh` immediately",
          "`docker build --no-cache`",
          "`docker stats <id>`"
        ],
        "answer": 0,
        "explanation": "You cannot `docker exec` into a stopped container. Start with `docker logs` and `docker inspect` (checking `State.ExitCode` and `State.OOMKilled`)."
      },
      {
        "id": "d3_28",
        "concept": "Container Security & Debugging",
        "q": "Why should you NEVER pass a database password or API token via `ARG` or `ENV` baked into a Dockerfile?",
        "options": [
          "Both `ARG` and `ENV` values are stored in plaintext inside the image metadata (`docker history` / `docker inspect`) and remain permanently in pushed registries",
          "Docker encrypts `ARG` so the app cannot read it",
          "`ENV` variables are stripped during `docker push`",
          "BuildKit fails if any variable is named `PASSWORD`"
        ],
        "answer": 0,
        "explanation": "Inject runtime secrets via Kubernetes Secrets / AWS Secrets Manager / BuildKit `--mount=type=secret` at build time—never bake secrets into image layers."
      },
      {
        "id": "d3_29",
        "concept": "Container Security & Debugging",
        "q": "What is the security benefit of using Google Distroless base images (e.g., `gcr.io/distroless/nodejs20-debian12`) in production?",
        "options": [
          "They contain ONLY the app and runtime dependencies — no shell (`/bin/sh`), no package manager (`apt`/`apk`), and no `curl`, massively cutting CVE count and attacker post-exploitation tools",
          "They automatically patch application JavaScript bugs",
          "They include a built-in WAF",
          "They let you SSH directly into containers"
        ],
        "answer": 0,
        "explanation": "Distroless minimizes attack surface; when debugging is needed in Kubernetes, you attach an ephemeral debug container (`kubectl debug`) instead of shipping shells in prod."
      },
      {
        "id": "d3_30",
        "concept": "Container Security & Debugging",
        "q": "How do you prevent a runaway container on a standalone EC2 Docker host from crashing the entire host by exhausting all RAM?",
        "options": [
          "Pass cgroup limits at runtime (`docker run --memory=512m --cpus=1 ...`) so only that container is OOMKilled if it leaks memory",
          "Add `LIMIT RAM 512M` inside the Dockerfile",
          "Use `--privileged` mode",
          "Mount `/proc` as read-only"
        ],
        "answer": 0,
        "explanation": "By default Docker containers have UNLIMITED access to host CPU and RAM. Always enforce `--memory` and `--cpus` (or K8s `resources.limits`)."
      }
    ]
  },
  "4": {
    "module": "Day 4: Kubernetes Core, Services & NGINX Proxy",
    "questions": [
      {
        "id": "d4_1",
        "concept": "Kubernetes Control Plane & Architecture",
        "q": "Which Kubernetes Control Plane component is the ONLY component that communicates directly with `etcd`?",
        "options": [
          "kube-apiserver",
          "kube-scheduler",
          "kube-controller-manager",
          "kubelet"
        ],
        "answer": 0,
        "explanation": "Every component (kubectl, scheduler, controllers, kubelet) talks strictly through `kube-apiserver`, which handles AuthN, AuthZ (RBAC), Admission Control, and persistence to `etcd`."
      },
      {
        "id": "d4_2",
        "concept": "Kubernetes Control Plane & Architecture",
        "q": "What is the exact responsibility of `kube-scheduler` vs `kubelet`?",
        "options": [
          "`kube-scheduler` watches unscheduled Pending Pods and binds each Pod to the best Node (filtering & scoring); `kubelet` runs on each Worker Node and tells containerd to actually pull images and start containers",
          "`kube-scheduler` restarts crashed containers; `kubelet` writes to `etcd`",
          "`kubelet` routes Service ClusterIP traffic; `kube-scheduler` creates ReplicaSets",
          "Both run only inside the Control Plane"
        ],
        "answer": 0,
        "explanation": "The scheduler only makes the placement decision (writes `spec.nodeName`); the node's `kubelet` watches for pods assigned to its node and executes them via CRI (containerd)."
      },
      {
        "id": "d4_3",
        "concept": "Kubernetes Control Plane & Architecture",
        "q": "In your EC2-to-EKS migration story at Zibtek, what Kubernetes Control Plane component automatically recreates a failed Pod if a worker node dies or a container crashes?",
        "options": [
          "kube-controller-manager (specifically the Node Controller & ReplicaSet Controller reconciling actual state against desired state in `etcd`)",
          "CoreDNS",
          "kube-proxy",
          "AWS CloudTrail"
        ],
        "answer": 0,
        "explanation": "Kubernetes runs continuous reconciliation loops inside `kube-controller-manager` to guarantee actual running replicas match `spec.replicas`, eliminating manual container restarts."
      },
      {
        "id": "d4_4",
        "concept": "Kubernetes Control Plane & Architecture",
        "q": "Why should a production `etcd` cluster always have an ODD number of nodes (3 or 5) rather than an even number (2 or 4)?",
        "options": [
          "etcd uses the Raft consensus algorithm requiring a strict majority quorum (`(N/2)+1`); 4 nodes has the exact same fault tolerance (1 failure) as 3 nodes while adding write latency and split-brain risk",
          "etcd software refuses to start with an even node count",
          "Odd nodes double read throughput automatically",
          "AWS EKS requires 3 Availability Zones for billing"
        ],
        "answer": 0,
        "explanation": "Raft quorum for 3 nodes is 2 (tolerates 1 failure); for 4 nodes quorum is 3 (still tolerates only 1 failure!). 5 nodes tolerates 2 failures."
      },
      {
        "id": "d4_5",
        "concept": "Kubernetes Control Plane & Architecture",
        "q": "What happens to currently running application Pods on Worker Nodes if the Kubernetes Control Plane (`kube-apiserver`) goes down temporarily for 5 minutes?",
        "options": [
          "Existing Pods keep running and serving traffic normally, but no new deployments, scaling, self-healing, or `kubectl` changes can occur until the Control Plane recovers",
          "All Pods across all Worker Nodes immediately terminate",
          "kube-proxy stops forwarding all Service traffic immediately",
          "Worker Nodes automatically reboot"
        ],
        "answer": 0,
        "explanation": "Data plane traffic continues running independently on worker nodes; only control-plane reconciliation and API mutations pause."
      },
      {
        "id": "d4_6",
        "concept": "Kubernetes Control Plane & Architecture",
        "q": "What is the primary job of `kube-proxy` running as a DaemonSet on every Worker Node?",
        "options": [
          "Maintains network rules (iptables / IPVS) on each node so traffic sent to a Kubernetes Service ClusterIP/NodePort is load-balanced to healthy backend Pod IPs",
          "Terminates external HTTPS/TLS certificates for Ingress",
          "Pulls Docker images from AWS ECR",
          "Scrapes Prometheus metrics from pods"
        ],
        "answer": 0,
        "explanation": "`kube-proxy` watches Services and EndpointSlices via the API server and programs node-level iptables/IPVS rules for Service virtual IP routing."
      },
      {
        "id": "d4_7",
        "concept": "Workloads, Pods & Health Probes",
        "q": "What is the exact difference between a **Liveness Probe** and a **Readiness Probe** in Kubernetes?",
        "options": [
          "Failing a Liveness Probe causes kubelet to RESTART the container (fixes deadlocks); failing a Readiness Probe REMOVES the Pod IP from Service Endpoints (stops sending traffic without killing it)",
          "Failing a Readiness Probe restarts the container; failing a Liveness Probe removes it from Ingress",
          "Liveness Probes run once at startup; Readiness Probes run only during shutdown",
          "Both probes restart the container immediately"
        ],
        "answer": 0,
        "explanation": "Never point a Liveness probe at an external DB dependency — if the DB blips, Liveness will crash-loop all your pods! Use Readiness to stop traffic safely."
      },
      {
        "id": "d4_8",
        "concept": "Workloads, Pods & Health Probes",
        "q": "When should you use a **StatefulSet** instead of a **Deployment**, and when should you use a **DaemonSet**?",
        "options": [
          "StatefulSet for stateful apps needing stable network identities (`pod-0`, `pod-1`) & per-pod PersistentVolumes; DaemonSet to run exactly one pod on EVERY node (e.g., log collectors, node-exporter)",
          "Deployment for databases; StatefulSet for stateless REST APIs",
          "DaemonSet for scheduled cron jobs; StatefulSet for auto-scaling frontends",
          "StatefulSet cannot use Kubernetes Services"
        ],
        "answer": 0,
        "explanation": "Deployments treat pods as interchangeable cattle; StatefulSets give ordered startup and sticky PVCs; DaemonSets ensure node-level agents run on every worker."
      },
      {
        "id": "d4_9",
        "concept": "Workloads, Pods & Health Probes",
        "q": "Why would you add a **Startup Probe** to a slow-booting legacy Java/ERP container that takes 90 seconds to initialize?",
        "options": [
          "It disables Liveness and Readiness checks until the container finishes booting, preventing kubelet from prematurely killing a slow-starting pod in a CrashLoop",
          "It doubles the container's CPU limit during boot",
          "It runs before InitContainers start",
          "It skips pulling the container image if cached"
        ],
        "answer": 0,
        "explanation": "Without a Startup Probe, you'd have to set huge Liveness `initialDelaySeconds` or risk kubelet killing the pod mid-boot."
      },
      {
        "id": "d4_10",
        "concept": "Workloads, Pods & Health Probes",
        "q": "What is the key difference between CPU `limits` and Memory `limits` when a Pod exceeds them in Kubernetes?",
        "options": [
          "CPU is compressible (exceeding CPU limit THROTTLES the container slower); Memory is incompressible (exceeding Memory limit triggers OOMKilled Exit Code 137)",
          "Exceeding CPU limit kills the pod immediately; exceeding Memory limit slows it down",
          "Both CPU and Memory limits immediately evict the pod",
          "Limits are only used by `kube-scheduler` for node placement"
        ],
        "answer": 0,
        "explanation": "`requests` are used by `kube-scheduler` to guarantee capacity on a node; `limits` are enforced by cgroups (CPU throttles, Memory OOMKills)."
      },
      {
        "id": "d4_11",
        "concept": "Workloads, Pods & Health Probes",
        "q": "How do `InitContainers` differ from regular sidecar containers inside a Pod?",
        "options": [
          "InitContainers run sequentially to completion BEFORE main app containers start (great for DB migrations or config prep); regular containers run in parallel for the Pod's lifetime",
          "InitContainers run AFTER the main container exits",
          "InitContainers share a separate Pod IP address",
          "InitContainers cannot mount ConfigMaps or Secrets"
        ],
        "answer": 0,
        "explanation": "If any InitContainer fails, Kubernetes restarts the Pod until it succeeds—guaranteeing preconditions before the main app boots."
      },
      {
        "id": "d4_12",
        "concept": "Workloads, Pods & Health Probes",
        "q": "How do you safely roll back a broken Kubernetes Deployment (`payments-api`) to the previous working ReplicaSet?",
        "options": [
          "kubectl rollout undo deployment/payments-api",
          "kubectl delete deployment/payments-api",
          "kubectl scale deployment/payments-api --replicas=0",
          "kubectl drain deployment/payments-api"
        ],
        "answer": 0,
        "explanation": "Deployments retain old ReplicaSets (`revisionHistoryLimit`). `kubectl rollout undo` immediately shifts traffic back to the last stable revision."
      },
      {
        "id": "d4_13",
        "concept": "Services, Ingress & NGINX Reverse Proxy",
        "q": "Compare Kubernetes Service types: `ClusterIP`, `NodePort`, and `LoadBalancer`.",
        "options": [
          "ClusterIP exposes the Service only inside the cluster (default); NodePort opens a static port (30000–32767) on every Node; LoadBalancer provisions an external cloud LB (e.g., AWS NLB/ALB) forwarding to the Service",
          "ClusterIP exposes pods to the public internet; NodePort is internal-only",
          "LoadBalancer does not create a ClusterIP underneath",
          "NodePort supports TLS termination and path-based routing natively"
        ],
        "answer": 0,
        "explanation": "ClusterIP is the internal building block; NodePort builds on ClusterIP; LoadBalancer builds on NodePort (or direct Pod IPs via AWS VPC CNI IP mode)."
      },
      {
        "id": "d4_14",
        "concept": "Services, Ingress & NGINX Reverse Proxy",
        "q": "Why do production Kubernetes clusters use an **Ingress Controller (NGINX / AWS ALB)** instead of creating 20 separate `type: LoadBalancer` Services?",
        "options": [
          "One Ingress Controller shares a SINGLE cloud Load Balancer to route multiple hostnames/paths (`/api`, `/auth`) and centralize TLS termination, saving cloud LB costs and simplifying routing",
          "LoadBalancer Services cannot route HTTP traffic",
          "Ingress removes the need for Kubernetes Services completely",
          "Ingress works without any controller pod running in the cluster"
        ],
        "answer": 0,
        "explanation": "Every `type: LoadBalancer` provisions a billable cloud LB (~$18–25/mo each). One Ingress Controller consolidates routing, TLS, rate limiting, and host/path rules."
      },
      {
        "id": "d4_15",
        "concept": "Services, Ingress & NGINX Reverse Proxy",
        "q": "A Service exists and Pods are `1/1 Running`, yet curling the Service returns `Connection refused`. You run `kubectl get endpoints my-svc` and see `<none>`. What is wrong?",
        "options": [
          "The Service's `spec.selector` labels do NOT match the Pod's `metadata.labels` (or Pods are failing Readiness Probes)",
          "CoreDNS is down",
          "The Ingress TLS certificate expired",
          "The container has no memory limit"
        ],
        "answer": 0,
        "explanation": "`kubectl get endpoints` (or `endpointslices`) is the #1 check for Service connectivity. Empty endpoints almost always mean a label selector mismatch or failed Readiness Probe."
      },
      {
        "id": "d4_16",
        "concept": "Services, Ingress & NGINX Reverse Proxy",
        "q": "In NGINX configured as a reverse proxy in front of multiple backend replicas, what do `upstream` health checks and `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;` accomplish?",
        "options": [
          "Balances traffic across replicas while bypassing failed nodes, and preserves the real client IP address for backend logs/rate-limiting instead of showing only NGINX's IP",
          "Encrypts the backend PostgreSQL database",
          "Exposes container ports directly to the public internet",
          "Automatically scales Kubernetes Deployments"
        ],
        "answer": 0,
        "explanation": "Without `X-Forwarded-For` and `X-Real-IP`, backend logs see only NGINX's internal IP, breaking client IP auditing and rate limits."
      },
      {
        "id": "d4_17",
        "concept": "Services, Ingress & NGINX Reverse Proxy",
        "q": "What is the internal Kubernetes FQDN format to reach a Service named `billing-svc` in namespace `finance` from a Pod in namespace `default`?",
        "options": [
          "`billing-svc.finance.svc.cluster.local` (or shorthand `billing-svc.finance`)",
          "`finance.billing-svc.local`",
          "`billing-svc.default.cluster`",
          "`http://billing-svc` (CoreDNS resolves across all namespaces without specifying namespace)"
        ],
        "answer": 0,
        "explanation": "Within the same namespace, `billing-svc` works. Across namespaces, you must qualify at least `billing-svc.finance` (full FQDN: `<svc>.<ns>.svc.cluster.local`)."
      },
      {
        "id": "d4_18",
        "concept": "Services, Ingress & NGINX Reverse Proxy",
        "q": "In a Kubernetes Service manifest, what is the difference between `port` and `targetPort`?",
        "options": [
          "`port` is the port exposed by the Service's ClusterIP; `targetPort` is the actual port the application container listens on inside the Pod",
          "`targetPort` is the external public port on the internet; `port` is the container port",
          "They must always be the same number",
          "`targetPort` only applies to NodePort Services"
        ],
        "answer": 0,
        "explanation": "For example, a Service can expose clean `port: 80` internally while forwarding to Node.js listening on `targetPort: 3000`."
      },
      {
        "id": "d4_19",
        "concept": "ConfigMaps, Secrets & Storage",
        "q": "Are Kubernetes Secrets encrypted by default inside `etcd`?",
        "options": [
          "No — by default Secrets are only Base64-encoded (NOT encrypted); you must enable Encryption at Rest (e.g., AWS KMS envelope encryption on EKS) and strict RBAC",
          "Yes — Kubernetes always uses AES-256 encryption out of the box",
          "Yes — Base64 is a strong one-way encryption algorithm",
          "Secrets are never stored in `etcd`"
        ],
        "answer": 0,
        "explanation": "Classic interview question! Base64 is encoding, not encryption. Production EKS clusters enable KMS encryption for `etcd` Secrets and often use External Secrets Operator with AWS Secrets Manager."
      },
      {
        "id": "d4_20",
        "concept": "ConfigMaps, Secrets & Storage",
        "q": "You update a ConfigMap value. When does a running Pod automatically see the updated value WITHOUT restarting?",
        "options": [
          "Only when the ConfigMap is mounted as a Volume (not via `subPath`); environment variables injected via `envFrom`/`valueFrom` require a Pod restart to pick up changes",
          "Both env vars and volume mounts update instantly without restart",
          "Neither updates; you must recreate the Deployment",
          "Only environment variables update live"
        ],
        "answer": 0,
        "explanation": "Volume-mounted ConfigMaps sync periodically via kubelet (unless `subPath` is used). Env vars are frozen at process startup, so teams use tools like Reloader or hash annotations to trigger rollouts."
      },
      {
        "id": "d4_21",
        "concept": "ConfigMaps, Secrets & Storage",
        "q": "How do `StorageClass`, `PersistentVolumeClaim (PVC)`, and `PersistentVolume (PV)` work together in Dynamic Provisioning on AWS EKS?",
        "options": [
          "A Pod references a PVC -> the PVC specifies a StorageClass (e.g., `gp3` via EBS CSI Driver) -> Kubernetes automatically provisions an AWS EBS volume and binds a PV to the PVC",
          "Admins must manually create every EBS volume before any PVC can exist",
          "Pods mount a StorageClass directly without a PVC",
          "PVCs are cluster-scoped while PVs are namespace-scoped"
        ],
        "answer": 0,
        "explanation": "Note the scope too: PVCs are namespace-scoped, while PVs and StorageClasses are cluster-scoped."
      },
      {
        "id": "d4_22",
        "concept": "ConfigMaps, Secrets & Storage",
        "q": "Why does an AWS EBS PersistentVolume fail if two Pods on DIFFERENT Worker Nodes try to mount it simultaneously with `ReadWriteMany` (RWX)?",
        "options": [
          "AWS EBS supports `ReadWriteOnce` (RWO — single node) only; for multi-node shared `ReadWriteMany` (RWX), use Amazon EFS CSI Driver",
          "Kubernetes does not support `ReadWriteMany` at all",
          "You just need to increase the EBS volume size",
          "EBS requires a DaemonSet for RWX"
        ],
        "answer": 0,
        "explanation": "EBS = RWO (block storage attached to one EC2 node). EFS = RWX (NFS shared across multiple nodes/AZs)."
      },
      {
        "id": "d4_23",
        "concept": "ConfigMaps, Secrets & Storage",
        "q": "What does setting `reclaimPolicy: Retain` vs `Delete` on a StorageClass control?",
        "options": [
          "`Retain` preserves the underlying AWS EBS volume and data even if the PVC is deleted (safer for databases); `Delete` destroys the EBS volume automatically when the PVC is deleted",
          "`Retain` keeps deleted Pods running for 24 hours",
          "`Delete` clears temporary `/tmp` files inside the container",
          "`Retain` takes hourly EBS snapshots automatically"
        ],
        "answer": 0,
        "explanation": "Always use `Retain` for production databases so an accidental `kubectl delete pvc` doesn't wipe the underlying EBS volume."
      },
      {
        "id": "d4_24",
        "concept": "ConfigMaps, Secrets & Storage",
        "q": "What happens to files written inside an `emptyDir` volume when a container inside a Pod crashes and restarts vs when the entire Pod is deleted?",
        "options": [
          "Data survives container restarts within the same Pod, but is permanently deleted when the Pod is deleted or rescheduled to another node",
          "Data is wiped on every container restart",
          "Data persists forever on AWS S3",
          "`emptyDir` is read-only"
        ],
        "answer": 0,
        "explanation": "`emptyDir` is great for sharing scratch/cache files between containers in the same Pod (e.g., an InitContainer populating files for the main container)."
      },
      {
        "id": "d4_25",
        "concept": "Scheduling, RBAC & Zero-Downtime",
        "q": "What is the exact difference between a Kubernetes `Role` and a `ClusterRole` in RBAC?",
        "options": [
          "`Role` grants permissions inside a SINGLE Namespace; `ClusterRole` grants permissions cluster-wide (or across all namespaces, and for cluster-scoped objects like Nodes/PVs)",
          "`Role` is for human users; `ClusterRole` is only for Pods",
          "`ClusterRole` automatically gives root SSH access to worker nodes",
          "`Role` overrides `ClusterRole` with explicit Deny"
        ],
        "answer": 0,
        "explanation": "You bind a `Role` with a `RoleBinding` (namespace-scoped) and a `ClusterRole` with either a `ClusterRoleBinding` (all namespaces) or a `RoleBinding` (reusable template scoped to 1 namespace)."
      },
      {
        "id": "d4_26",
        "concept": "Scheduling, RBAC & Zero-Downtime",
        "q": "How do **Taints and Tolerations** work together during Pod scheduling?",
        "options": [
          "A Taint applied to a Node repels Pods unless the Pod has a matching Toleration (useful for dedicating GPU or monitoring nodes)",
          "A Toleration forces a Pod onto a specific Node even without NodeAffinity",
          "Taints are applied to Pods and Tolerations to Nodes",
          "Taints automatically delete running Pods with `PreferNoSchedule`"
        ],
        "answer": 0,
        "explanation": "Important nuance: a Toleration PERMITS a Pod to schedule on a tainted node, it does not GUARANTEE it — pair with NodeAffinity if you want to attract it exclusively there."
      },
      {
        "id": "d4_27",
        "concept": "Scheduling, RBAC & Zero-Downtime",
        "q": "Why do zero-downtime Kubernetes deployments often add a `lifecycle.preStop` hook (`sleep 10`) alongside Readiness Probes?",
        "options": [
          "Because Pod termination (`SIGTERM`) and Endpoint removal from kube-proxy/ALB happen asynchronously in parallel; a short `preStop` sleep lets load balancers finish draining before the app closes its listening socket",
          "It gives Kubernetes time to pull the new Docker image",
          "It forces `etcd` to flush disk buffers",
          "It prevents OOMKills during shutdown"
        ],
        "answer": 0,
        "explanation": "Without a `preStop` delay, brief 502 errors occur during rolling updates because requests still arrive for 1–3 seconds after the app already received SIGTERM."
      },
      {
        "id": "d4_28",
        "concept": "Scheduling, RBAC & Zero-Downtime",
        "q": "What does a `PodDisruptionBudget (PDB)` with `minAvailable: 2` protect against?",
        "options": [
          "Voluntary disruptions (like `kubectl drain` during EKS node upgrades or Cluster Autoscaler scale-down) from terminating too many replicas simultaneously",
          "Sudden hardware failures or kernel panics",
          "Application bugs causing `CrashLoopBackOff`",
          "DDoS traffic exceeding Ingress capacity"
        ],
        "answer": 0,
        "explanation": "PDBs cannot stop involuntary hardware crashes, but they guarantee availability during planned cluster upgrades and node drains."
      },
      {
        "id": "d4_29",
        "concept": "Scheduling, RBAC & Zero-Downtime",
        "q": "What is the difference between `kubectl cordon <node>` and `kubectl drain <node>` before node maintenance?",
        "options": [
          "`cordon` only marks the node unschedulable (existing pods stay running); `drain` cordons AND gracefully evicts existing pods to other healthy nodes",
          "`drain` deletes the EC2 instance in AWS; `cordon` reboots it",
          "`cordon` evicts pods immediately; `drain` leaves them running",
          "Both commands behave identically"
        ],
        "answer": 0,
        "explanation": "Use `kubectl drain <node> --ignore-daemonsets --delete-emptydir-data` during upgrades, and `kubectl uncordon <node>` once maintenance finishes."
      },
      {
        "id": "d4_30",
        "concept": "Scheduling, RBAC & Zero-Downtime",
        "q": "By default in Kubernetes (with no NetworkPolicies created), how can Pods communicate across namespaces?",
        "options": [
          "All Pods can communicate freely with ALL other Pods across all namespaces (flat allow-all network) until a `NetworkPolicy` restricts traffic",
          "Pods are completely isolated by namespace by default",
          "Only Pods sharing the same Worker Node can communicate",
          "Cross-namespace communication requires an AWS NAT Gateway"
        ],
        "answer": 0,
        "explanation": "Kubernetes Namespaces provide logical/RBAC isolation, NOT network isolation! You must apply NetworkPolicies (supported by Calico/Cilium/VPC CNI) for pod-level firewalling."
      }
    ]
  },
  "5": {
    "module": "Day 5: Terraform & Infrastructure as Code",
    "questions": [
      {
        "id": "d5_1",
        "concept": "Terraform Lifecycle & Core Workflow",
        "q": "What does `terraform init` actually do when you run it in a newly cloned Terraform repository?",
        "options": [
          "Downloads required provider plugins, initializes the configured remote backend, and downloads referenced modules into `.terraform/`",
          "Creates AWS resources immediately in dry-run mode",
          "Locks the DynamoDB state table permanently",
          "Generates a new `terraform.tfstate` file overwriting production"
        ],
        "answer": 0,
        "explanation": "`terraform init` bootstraps the working directory (`.terraform` + `.terraform.lock.hcl` provider version lockfile) without touching cloud resources."
      },
      {
        "id": "d5_2",
        "concept": "Terraform Lifecycle & Core Workflow",
        "q": "Why should you commit `.terraform.lock.hcl` to Git, while adding `.terraform/` and `*.tfstate` to `.gitignore`?",
        "options": [
          "`.terraform.lock.hcl` guarantees every teammate and CI runner uses the exact same provider versions/checksums; `.terraform/` contains huge binaries and `*.tfstate` contains sensitive secrets/local state",
          "`.terraform.lock.hcl` stores AWS IAM credentials safely",
          "Git refuses to commit `.hcl` files larger than 1 MB",
          "`.terraform/` is required only on Windows machines"
        ],
        "answer": 0,
        "explanation": "Locking provider checksums prevents surprise breaking provider upgrades between dev laptops and Jenkins/GitHub Actions pipelines."
      },
      {
        "id": "d5_3",
        "concept": "Terraform Lifecycle & Core Workflow",
        "q": "In production CI/CD pipelines, why is `terraform plan -out=tfplan` followed by `terraform apply tfplan` strongly preferred over running `terraform apply -auto-approve` blindly?",
        "options": [
          "Applying the saved binary plan guarantees Terraform executes the EXACT reviewed/approved changes and fails if state shifted in between — preventing unexpected resource destruction",
          "`-out=tfplan` runs 5x faster by skipping AWS API calls",
          "`terraform apply` without a plan file does not update `tfstate`",
          "`tfplan` automatically encrypts S3 buckets"
        ],
        "answer": 0,
        "explanation": "Reviewing `plan` before `apply` (as you did at Zibtek) and applying the saved plan artifact ensures zero surprises between PR review and production apply."
      },
      {
        "id": "d5_4",
        "concept": "Terraform Lifecycle & Core Workflow",
        "q": "What is the exact difference between a `resource` block and a `data` source block in Terraform?",
        "options": [
          "`resource` creates, updates, and destroys managed infrastructure; `data` performs a read-only lookup of existing infrastructure managed outside the current config (e.g., latest Ubuntu AMI or existing VPC)",
          "`data` creates databases like RDS; `resource` creates EC2 instances",
          "`data` blocks are evaluated only during `terraform destroy`",
          "`resource` blocks cannot reference outputs from `data` blocks"
        ],
        "answer": 0,
        "explanation": "Data sources let Terraform query existing cloud objects dynamically without taking ownership of their lifecycle."
      },
      {
        "id": "d5_5",
        "concept": "Terraform Lifecycle & Core Workflow",
        "q": "How does Terraform determine the exact order in which to create a VPC, Subnets, and an EKS cluster?",
        "options": [
          "By building an implicit Dependency Graph (DAG) from attribute references (e.g., `vpc_id = aws_vpc.main.id`), running independent resources in parallel; `depends_on` is only needed for hidden dependencies",
          "Strictly top-to-bottom based on line numbers in `main.tf`",
          "Alphabetically by filename (`a.tf` before `z.tf`)",
          "You must explicitly declare `depends_on` on every single resource"
        ],
        "answer": 0,
        "explanation": "Terraform builds a Directed Acyclic Graph (DAG) automatically from expressions and parallelizes creation (default parallelism = 10)."
      },
      {
        "id": "d5_6",
        "concept": "Terraform Lifecycle & Core Workflow",
        "q": "What is the difference between `terraform validate` and `terraform plan`?",
        "options": [
          "`validate` checks HCL syntax and internal attribute consistency offline without contacting AWS; `plan` authenticates to AWS, refreshes real state, and computes the exact diff",
          "`validate` checks AWS IAM permissions; `plan` only checks syntax",
          "`validate` automatically formats indentation like `terraform fmt`",
          "They are aliases for the exact same command"
        ],
        "answer": 0,
        "explanation": "Run `terraform fmt -check` and `terraform validate` as fast pre-checks in CI before authenticating to AWS for `terraform plan`."
      },
      {
        "id": "d5_7",
        "concept": "Terraform State, Locking & Drift",
        "q": "Why does `terraform.tfstate` exist at all — why doesn't Terraform just inspect your AWS account directly every time?",
        "options": [
          "State maps your HCL resource names to real cloud resource IDs, tracks metadata/dependencies for deletion order, and improves performance on large accounts",
          "AWS APIs do not support describing existing resources",
          "State is only needed for local Docker providers",
          "State stores your `.tf` source code backup"
        ],
        "answer": 0,
        "explanation": "Without state, Terraform wouldn't know which specific EC2 instances in a shared AWS account belong to your codebase versus another team's."
      },
      {
        "id": "d5_8",
        "concept": "Terraform State, Locking & Drift",
        "q": "How do you configure a production-grade remote backend on AWS so two engineers cannot corrupt state by running `terraform apply` at the same time?",
        "options": [
          "Use an encrypted, versioned Amazon S3 bucket with state locking enabled (`use_lockfile = true` in modern Terraform or a DynamoDB lock table)",
          "Commit `terraform.tfstate` into a private GitHub branch",
          "Store `terraform.tfstate` on a shared Google Drive folder",
          "Disable state refresh with `-refresh=false`"
        ],
        "answer": 0,
        "explanation": "S3 Versioning protects against state loss, SSE-KMS encrypts sensitive values in state, and S3 native lockfile / DynamoDB locking prevents concurrent apply corruption."
      },
      {
        "id": "d5_9",
        "concept": "Terraform State, Locking & Drift",
        "q": "Someone manually edited a Security Group rule inside the AWS Console (Configuration Drift). What happens on the next `terraform plan`?",
        "options": [
          "Terraform refreshes live AWS state, detects the manual drift against your `.tf` code, and plans to revert the Security Group back to match your HCL code",
          "Terraform automatically updates your `.tf` source files to include the console edit",
          "Terraform ignores console edits completely",
          "Terraform destroys the entire VPC"
        ],
        "answer": 0,
        "explanation": "Terraform reconciles cloud state back to desired HCL code. To detect drift proactively, teams schedule daily `terraform plan -detailed-exitcode` jobs in CI."
      },
      {
        "id": "d5_10",
        "concept": "Terraform State, Locking & Drift",
        "q": "A Jenkins runner crashed mid-apply, leaving a stale Terraform state lock blocking all deployments. What is the safest recovery procedure?",
        "options": [
          "First verify 100% that no other CI job or teammate is actively running `apply`, then run `terraform force-unlock <LOCK_ID>`, followed by `terraform plan` to check for partial drift",
          "Delete the S3 bucket and recreate it",
          "Immediately run `terraform apply -lock=false` on every future pipeline",
          "Run `terraform destroy` to clear the lock"
        ],
        "answer": 0,
        "explanation": "Never pass `-lock=false` routinely or force-unlock without verifying no active apply is running, or you risk overlapping state writes."
      },
      {
        "id": "d5_11",
        "concept": "Terraform State, Locking & Drift",
        "q": "You want to bring an existing manually-created AWS RDS database under Terraform management WITHOUT destroying or recreating it. Which feature do you use?",
        "options": [
          "An `import` block (Terraform 1.5+, declarative & plan-able) or `terraform import <address> <aws_id>`",
          "`terraform taint`",
          "`terraform refresh --create`",
          "`terraform apply -replace`"
        ],
        "answer": 0,
        "explanation": "Declarative `import {}` blocks (plus `-generate-config-out`) let you preview imports cleanly inside `terraform plan` before modifying state."
      },
      {
        "id": "d5_12",
        "concept": "Terraform State, Locking & Drift",
        "q": "You renamed a resource block in code from `aws_s3_bucket.logs` to `aws_s3_bucket.app_logs`. Without doing anything extra, Terraform plans to DESTROY and recreate the prod bucket! How do you prevent downtime?",
        "options": [
          "Add a `moved { from = aws_s3_bucket.logs  to = aws_s3_bucket.app_logs }` block (or `terraform state mv`) so Terraform updates state in-place with zero destruction",
          "Run `terraform init -reconfigure`",
          "Add `count = 1` to the bucket",
          "Delete `terraform.tfstate`"
        ],
        "answer": 0,
        "explanation": "`moved` blocks are the modern, Git-reviewable way to refactor resource names or move resources into modules without destroying live infrastructure."
      },
      {
        "id": "d5_13",
        "concept": "Meta-Arguments (count, for_each, lifecycle)",
        "q": "You created 3 IAM users using `count = length(var.users)` where `var.users = [\"alice\", \"bob\", \"charlie\"]`. Why is removing `\"alice\"` from index 0 dangerous with `count`, and how does `for_each` fix it?",
        "options": [
          "`count` tracks resources by numeric index (`[0]`, `[1]`, `[2]`), so removing index 0 shifts everyone down and destroys/recreates `bob` and `charlie`! `for_each` keys by stable string (`[\"bob\"]`) so only `alice` is removed",
          "`count` cannot create more than 2 resources",
          "`for_each` creates resources faster in parallel than `count`",
          "Both `count` and `for_each` destroy all 3 users"
        ],
        "answer": 0,
        "explanation": "One of the most frequently asked Terraform interview questions! Use `count` for simple boolean toggles (`count = var.create_nat ? 1 : 0`) and `for_each` for collections."
      },
      {
        "id": "d5_14",
        "concept": "Meta-Arguments (count, for_each, lifecycle)",
        "q": "What does `lifecycle { create_before_destroy = true }` do when an immutable change (like a Launch Template or Security Group name) forces replacement?",
        "options": [
          "Provisions the new replacement resource FIRST, switches references over, and only THEN destroys the old resource — minimizing downtime",
          "Prevents the resource from ever being destroyed",
          "Ignores all future drift on the resource",
          "Creates a backup copy in another AWS Region"
        ],
        "answer": 0,
        "explanation": "Default Terraform replacement is destroy-then-create (causes outage). `create_before_destroy` flips the order for zero-downtime swaps."
      },
      {
        "id": "d5_15",
        "concept": "Meta-Arguments (count, for_each, lifecycle)",
        "q": "Which lifecycle rule prevents Terraform from accidentally wiping a critical production RDS database during a refactor or `apply`?",
        "options": [
          "`lifecycle { prevent_destroy = true }`",
          "`lifecycle { ignore_changes = all }`",
          "`sensitive = true`",
          "`nullable = false`"
        ],
        "answer": 0,
        "explanation": "`prevent_destroy = true` causes Terraform to exit with an error if any plan attempts to destroy that resource (pair it with AWS RDS `deletion_protection = true` too!)."
      },
      {
        "id": "d5_16",
        "concept": "Meta-Arguments (count, for_each, lifecycle)",
        "q": "An Auto Scaling Group or EKS Node Group's `desired_size` is dynamically changed by Cluster Autoscaler/Karpenter. How do you stop Terraform from constantly resetting `desired_size` back to 2 on every apply?",
        "options": [
          "Add `lifecycle { ignore_changes = [scaling_config[0].desired_size] }`",
          "Remove the EKS Node Group from Terraform state",
          "Use `depends_on`",
          "Run `terraform plan -refresh=false` forever"
        ],
        "answer": 0,
        "explanation": "`ignore_changes` tells Terraform to ignore attributes managed externally at runtime (like autoscaled replica counts or external tags)."
      },
      {
        "id": "d5_17",
        "concept": "Meta-Arguments (count, for_each, lifecycle)",
        "q": "You need to force recreation of a single misbehaving EC2 instance (`aws_instance.worker`) without touching anything else. Which modern command replaces the deprecated `terraform taint`?",
        "options": [
          "terraform apply -replace=\"aws_instance.worker\"",
          "terraform destroy -all",
          "terraform state rm aws_instance.worker",
          "terraform init -upgrade"
        ],
        "answer": 0,
        "explanation": "`-replace` is safer than legacy `terraform taint` because it doesn't mutate state ahead of time and lets you inspect the replacement inside a single plan/apply."
      },
      {
        "id": "d5_18",
        "concept": "Meta-Arguments (count, for_each, lifecycle)",
        "q": "When should you use a `dynamic` block inside a Terraform resource?",
        "options": [
          "To dynamically generate repeated nested blocks (like multiple `ingress` rules inside an `aws_security_group`) from a list/map variable instead of copy-pasting blocks",
          "To deploy resources across multiple AWS accounts simultaneously",
          "To generate random passwords",
          "To replace `terraform.tfvars` files"
        ],
        "answer": 0,
        "explanation": "`dynamic` blocks eliminate boilerplate for repeatable nested configuration blocks while keeping HCL DRY."
      },
      {
        "id": "d5_19",
        "concept": "Modules & Multi-Environment Strategy",
        "q": "What is the main risk of using **Terraform Workspaces** (`dev`, `stage`, `prod`) inside a single directory compared to separate directory-per-environment layouts (`envs/dev`, `envs/prod`)?",
        "options": [
          "Workspaces share the exact same backend credentials and code version, increasing blast radius (easy to accidentally run `apply` in `prod` workspace) and making gradual env promotion harder",
          "Workspaces do not support S3 remote state",
          "Workspaces cannot use Terraform modules",
          "Workspaces only work on Terraform Cloud paid plans"
        ],
        "answer": 0,
        "explanation": "Most mature teams prefer separate directories (each with isolated S3 state key + IAM role) calling version-pinned reusable modules (`?ref=v1.2.0`), or Terragrunt."
      },
      {
        "id": "d5_20",
        "concept": "Modules & Multi-Environment Strategy",
        "q": "Why should you always pin module versions (`version = \"~> 20.0\"` or Git tags `?ref=v1.4.0`) instead of pointing production modules to `main` branch?",
        "options": [
          "So an upstream breaking commit merged to `main` cannot silently trigger unintended replacements or outages in production during the next `terraform init -upgrade`",
          "Terraform refuses to download modules from `main`",
          "Version pinning skips `terraform plan`",
          "Git tags encrypt module code automatically"
        ],
        "answer": 0,
        "explanation": "Immutable version pinning lets you test `v1.5.0` in `dev`, validate `plan`, and promote cleanly to `prod`."
      },
      {
        "id": "d5_21",
        "concept": "Modules & Multi-Environment Strategy",
        "q": "How does a root module receive the created VPC ID back from a child module (`module \"vpc\"`)?",
        "options": [
          "Declare an `output \"vpc_id\"` block inside the child module and reference it in the root module as `module.vpc.vpc_id`",
          "Reference `aws_vpc.main.id` directly from the root module",
          "Read `terraform.tfstate` using a Bash script",
          "Pass it via `terraform.tfvars`"
        ],
        "answer": 0,
        "explanation": "Modules encapsulate internal resources; inputs flow IN via `variable` blocks and values flow OUT strictly via `output` blocks."
      },
      {
        "id": "d5_22",
        "concept": "Modules & Multi-Environment Strategy",
        "q": "How can one Terraform repository deploy resources into TWO different AWS Regions (e.g., `ap-south-1` for EKS and `us-east-1` for CloudFront ACM certs) simultaneously?",
        "options": [
          "Define a second `provider \"aws\"` block with an `alias = \"us_east_1\"` and pass `provider = aws.us_east_1` to the ACM certificate resource",
          "Create two separate AWS accounts",
          "Run `terraform apply` twice changing `AWS_REGION` each time",
          "Terraform does not support multi-region resources in one config"
        ],
        "answer": 0,
        "explanation": "Provider aliases are standard for AWS architectures (especially CloudFront/WAF global certificates requiring `us-east-1` alongside `ap-south-1` workloads)."
      },
      {
        "id": "d5_23",
        "concept": "Modules & Multi-Environment Strategy",
        "q": "In Terraform variable precedence, which source wins (highest priority) if the same variable is defined in multiple places?",
        "options": [
          "CLI flags (`-var` or `-var-file`), overriding `*.auto.tfvars`, `terraform.tfvars`, `TF_VAR_*` env vars, and variable `default` values",
          "The `default` value inside `variables.tf`",
          "`TF_VAR_*` environment variables override `-var` flags",
          "`terraform.tfvars` overrides CLI `-var` flags"
        ],
        "answer": 0,
        "explanation": "Precedence lowest to highest: `default` < `TF_VAR_*` < `terraform.tfvars` < `*.auto.tfvars` < `-var` / `-var-file`."
      },
      {
        "id": "d5_24",
        "concept": "Modules & Multi-Environment Strategy",
        "q": "What is the purpose of `locals { ... }` blocks in Terraform compared to `variable` blocks?",
        "options": [
          "`locals` compute reusable internal expressions/naming conventions (like `common_tags` or `${var.env}-eks`) that cannot be overridden externally, keeping HCL DRY",
          "`locals` store resources created on your laptop",
          "`locals` are automatically exported as module outputs",
          "`locals` encrypt secrets inside state files"
        ],
        "answer": 0,
        "explanation": "Think of `variable` as function parameters, `output` as return values, and `locals` as internal helper constants."
      },
      {
        "id": "d5_25",
        "concept": "Terraform Security & CI/CD Best Practices",
        "q": "You mark a DB password variable with `sensitive = true` in Terraform. Does that encrypt or remove the password from `terraform.tfstate`?",
        "options": [
          "NO — `sensitive = true` only redacts the value from CLI terminal/CI log output; it is STILL stored in plaintext inside `terraform.tfstate`!",
          "Yes — Terraform hashes sensitive values with SHA-256 before writing state",
          "Yes — sensitive values are omitted from `terraform.tfstate` completely",
          "Sensitive values are stored in AWS KMS instead of state"
        ],
        "answer": 0,
        "explanation": "Huge interview trap! That is why securing the S3 state bucket (KMS encryption, strict IAM, Block Public Access) and using ephemeral resources / AWS Secrets Manager is mandatory."
      },
      {
        "id": "d5_26",
        "concept": "Terraform Security & CI/CD Best Practices",
        "q": "Which open-source tools do DevSecOps teams run in CI pipelines to catch AWS misconfigurations (like public S3 buckets or `0.0.0.0/0` SSH) in Terraform code BEFORE `apply`?",
        "options": [
          "Trivy (`trivy config`), Checkov, or tfsec alongside `tflint`",
          "Prometheus and Grafana",
          "kubectl describe",
          "docker inspect"
        ],
        "answer": 0,
        "explanation": "Static IaC security scanners (`trivy config .`, `checkov -d .`) catch insecure IAM wildcards, unencrypted EBS/RDS, and open SGs directly on Pull Requests."
      },
      {
        "id": "d5_27",
        "concept": "Terraform Security & CI/CD Best Practices",
        "q": "You have 1,500 resources in a single monolithic `terraform.tfstate` file. `terraform plan` takes 15 minutes and one bad edit threatens the whole VPC + RDS + EKS. How should you architect it?",
        "options": [
          "Split state into layered stacks by blast radius & change frequency (e.g., `01-network-vpc`, `02-eks-cluster`, `03-databases`, `04-app-addons`) connected via `terraform_remote_state` or SSM/data sources",
          "Disable `terraform plan` in CI",
          "Increase the EC2 CPU size of the Jenkins runner",
          "Combine all environments into one workspace"
        ],
        "answer": 0,
        "explanation": "Layered state isolation keeps plans fast (<30s) and ensures an application config change can never accidentally nuke the VPC or RDS database."
      },
      {
        "id": "d5_28",
        "concept": "Terraform Security & CI/CD Best Practices",
        "q": "What does `terraform state rm aws_s3_bucket.legacy` do?",
        "options": [
          "Removes the bucket from Terraform's state tracking ONLY — the actual S3 bucket remains untouched and live in AWS",
          "Deletes the S3 bucket in AWS immediately",
          "Renames the bucket in AWS",
          "Deletes the entire `terraform.tfstate` file"
        ],
        "answer": 0,
        "explanation": "`state rm` lets you hand off or decouple a resource from Terraform management safely without destroying the real cloud asset."
      },
      {
        "id": "d5_29",
        "concept": "Terraform Security & CI/CD Best Practices",
        "q": "Why are Terraform `provisioners` (`local-exec` / `remote-exec`) considered a 'last resort' by HashiCorp?",
        "options": [
          "Terraform cannot model or track state inside arbitrary shell scripts, making runs non-idempotent and requiring SSH/network access into private instances",
          "Provisioners are only available in Terraform Enterprise",
          "Provisioners double AWS billing costs",
          "Provisioners cannot run on Linux"
        ],
        "answer": 0,
        "explanation": "Prefer immutable Packer AMIs, cloud-init `user_data`, Ansible, or Helm/Kubernetes providers over `remote-exec`."
      },
      {
        "id": "d5_30",
        "concept": "Terraform Security & CI/CD Best Practices",
        "q": "What is the purpose of a `terraform { required_version = \"~> 1.9\" }` block?",
        "options": [
          "Enforces compatible Terraform CLI versions across teammates and CI runners so someone running an older/newer binary doesn't accidentally upgrade the state file format",
          "Installs Terraform automatically on EC2",
          "Locks the AWS EKS Kubernetes version",
          "Specifies the Git branch to deploy"
        ],
        "answer": 0,
        "explanation": "Terraform state format upgrades are one-way; pinning `required_version` prevents accidental state incompatibilities across a team."
      }
    ]
  },
  "6": {
    "module": "Day 6: CI/CD Pipelines (Jenkins & GitHub Actions)",
    "questions": [
      {
        "id": "d6_1",
        "concept": "Jenkins Architecture & Declarative Pipelines",
        "q": "Why should you NEVER run heavy Docker/Maven builds directly on the Jenkins Controller (formerly Master) node in production?",
        "options": [
          "Builds can exhaust Controller CPU/RAM/disk (taking down all CI/CD) and expose Jenkins internal credentials/secrets stored on the Controller filesystem",
          "Jenkins Controller cannot run Linux shell commands",
          "Webhooks only trigger on Worker Agents",
          "Jenkins licenses charge per build on the Controller"
        ],
        "answer": 0,
        "explanation": "Best practice is `0` executors on the Controller — delegate all builds to isolated static or ephemeral Docker/Kubernetes Agents."
      },
      {
        "id": "d6_2",
        "concept": "Jenkins Architecture & Declarative Pipelines",
        "q": "What is the difference between a **Declarative** Jenkinsfile (`pipeline { agent ... stages { ... } }`) and a **Scripted** Jenkinsfile (`node { ... }`)?",
        "options": [
          "Declarative enforces a structured, readable schema with built-in validation, `post` blocks, and restart-from-stage; Scripted is raw Groovy offering maximum flexibility but harder governance",
          "Scripted pipelines cannot run inside Docker containers",
          "Declarative pipelines do not support `when` conditions or parallel stages",
          "Scripted pipelines are written in YAML"
        ],
        "answer": 0,
        "explanation": "Declarative is the modern enterprise standard (and you can still drop into a `script {}` block inside a stage whenever custom Groovy logic is needed)."
      },
      {
        "id": "d6_3",
        "concept": "Jenkins Architecture & Declarative Pipelines",
        "q": "How do you securely inject an AWS ECR credential or kubeconfig inside a Jenkinsfile without printing the secret in Console Output?",
        "options": [
          "Store it in Jenkins Credentials Store and bind it via `credentials('my-secret-id')` or `withCredentials([...])`, which automatically masks the value as `****` in logs",
          "Hardcode it inside `environment {}` in the Jenkinsfile",
          "Save it in a `.env` file committed to Git",
          "Print it with `echo` inside a `post` block"
        ],
        "answer": 0,
        "explanation": "Using Jenkins Credentials binding (or better yet, AWS IAM Instance/Pod Roles with zero static keys!) keeps secrets out of Git and masked in logs."
      },
      {
        "id": "d6_4",
        "concept": "Jenkins Architecture & Declarative Pipelines",
        "q": "In a Jenkins Declarative Pipeline, what does the `post { always { cleanWs() } failure { ... } }` block do?",
        "options": [
          "Runs guaranteed cleanup (`cleanWs()` prevents disk bloat) after every build regardless of outcome, and executes alert/rollback actions only when the build fails",
          "Runs before the `Checkout` stage starts",
          "Sends an HTTP POST webhook to GitHub automatically",
          "Retries failed stages infinitely"
        ],
        "answer": 0,
        "explanation": "Cleaning workspaces in `post { always {} }` and notifying Slack/Teams in `failure {}` are core production Jenkins hygiene practices."
      },
      {
        "id": "d6_5",
        "concept": "Jenkins Architecture & Declarative Pipelines",
        "q": "You manage 20 microservices with nearly identical build/test/Docker/EKS deploy Jenkinsfiles. How do you eliminate copy-pasted pipeline code?",
        "options": [
          "Create a **Jenkins Shared Library** (versioned Git repo) with reusable `vars/*.groovy` steps so each microservice Jenkinsfile is only 5–10 lines calling the shared template",
          "Combine all 20 microservices into one single container",
          "Copy-paste the Jenkinsfile and rename variables",
          "Use Freestyle GUI jobs instead of Jenkinsfiles"
        ],
        "answer": 0,
        "explanation": "Shared Libraries standardize security scans, tagging, and EKS deployment logic across dozens of repos from one central versioned codebase."
      },
      {
        "id": "d6_6",
        "concept": "Jenkins Architecture & Declarative Pipelines",
        "q": "How do ephemeral **Kubernetes Pod Agents** improve Jenkins scalability and security over static EC2 build VMs?",
        "options": [
          "Each build spins up a fresh, clean pod inside EKS with exact tool containers (Docker/Kaniko, kubectl, Trivy), scales to zero when idle (saving AWS cost), and terminates after the build leaving zero leftover state",
          "They eliminate the need for a Jenkinsfile",
          "They bypass Kubernetes RBAC",
          "They store build artifacts inside `etcd`"
        ],
        "answer": 0,
        "explanation": "Dynamic K8s agents eliminate 'works on agent-1, fails on agent-2' snowflake drift and cut idle EC2 build server costs."
      },
      {
        "id": "d6_7",
        "concept": "GitHub Actions & Workflow Automation",
        "q": "How can a GitHub Actions workflow authenticate to AWS (ECR/EKS/S3) WITHOUT storing any static long-lived `AWS_ACCESS_KEY_ID` or `AWS_SECRET_ACCESS_KEY` in GitHub Secrets?",
        "options": [
          "Use GitHub **OIDC (`id-token: write`)** with `aws-actions/configure-aws-credentials` to assume an AWS IAM Role via temporary STS tokens scoped strictly to that repo & branch",
          "Use `GITHUB_TOKEN` directly as an AWS password",
          "Pass AWS keys via commit messages",
          "GitHub Actions requires static IAM User keys for AWS"
        ],
        "answer": 0,
        "explanation": "GitHub OIDC -> AWS STS `AssumeRoleWithWebIdentity` is the gold standard in 2026–2027 interviews — zero static keys to rotate or leak."
      },
      {
        "id": "d6_8",
        "concept": "GitHub Actions & Workflow Automation",
        "q": "In GitHub Actions, what is the difference between `jobs.<job_id>.needs` and `strategy.matrix`?",
        "options": [
          "`needs` enforces sequential job dependencies (e.g., `deploy` waits for `build` & `test` to pass); `strategy.matrix` runs the same job in parallel across multiple combinations (e.g., Node 18/20/22 or multiple services)",
          "`needs` installs npm packages; `strategy.matrix` deploys to Kubernetes",
          "`matrix` runs jobs strictly sequentially",
          "Jobs run sequentially by default without `needs`"
        ],
        "answer": 0,
        "explanation": "By default, all jobs in a GitHub Actions workflow run IN PARALLEL unless linked with `needs:`."
      },
      {
        "id": "d6_9",
        "concept": "GitHub Actions & Workflow Automation",
        "q": "What happens if two developers push commits to `main` 10 seconds apart and you don't configure `concurrency:` in a GitHub Actions deploy workflow?",
        "options": [
          "Both deploy workflows can run simultaneously and race each other, potentially leaving an older commit deployed over a newer one! Setting `concurrency: { group: prod-deploy, cancel-in-progress: false }` queues them safely",
          "GitHub automatically cancels the newer commit",
          "The second push is rejected by Git",
          "Both jobs merge into a single container"
        ],
        "answer": 0,
        "explanation": "Use `cancel-in-progress: true` for PR lint/test runs (save minutes) and `cancel-in-progress: false` for prod deploy/Terraform runs (queue cleanly without corrupting mid-deploy)."
      },
      {
        "id": "d6_10",
        "concept": "GitHub Actions & Workflow Automation",
        "q": "How do you enforce manual approval gates before deploying to `production` in GitHub Actions?",
        "options": [
          "Configure a GitHub **Environment** (`environment: production`) with Required Reviewers and branch protection rules",
          "Add `sleep 3600` in the workflow YAML",
          "Email the manager before running `git push`",
          "Disable GitHub Actions webhooks"
        ],
        "answer": 0,
        "explanation": "GitHub Environments combine required human reviewers, wait timers, and environment-scoped secrets (`PROD_DB_URL` accessible only on protected `main`)."
      },
      {
        "id": "d6_11",
        "concept": "GitHub Actions & Workflow Automation",
        "q": "Why should you pin third-party GitHub Actions to a full 40-character commit SHA (e.g., `actions/checkout@b4ffde65...`) instead of a mutable tag like `@v4` in high-security pipelines?",
        "options": [
          "Because a compromised upstream maintainer could silently re-point a mutable `@v4` tag to malicious code that steals your CI secrets; commit SHAs are immutable",
          "Tags do not work on private repositories",
          "Commit SHAs run builds twice as fast",
          "GitHub deprecated `@v4` tags"
        ],
        "answer": 0,
        "explanation": "Pinning third-party Actions by full commit SHA protects against supply-chain attacks (like the tj-actions compromise)."
      },
      {
        "id": "d6_12",
        "concept": "GitHub Actions & Workflow Automation",
        "q": "How do you prevent a failing `npm run build` or flaky deploy from reaching production in GitHub Actions (as you fixed at Mars Track)?",
        "options": [
          "Pin exact Node/Docker runtime versions, use deterministic lockfile installs (`npm ci`), add lint/unit-test/validation stages before deploy, and enable Branch Protection requiring passing checks before merge",
          "Add `continue-on-error: true` to every step",
          "Deploy directly from developer laptops",
          "Skip `npm test` on Fridays"
        ],
        "answer": 0,
        "explanation": "Deterministic runtimes + lockfiles + mandatory validation gates eliminate 'works on my machine' pipeline failures."
      },
      {
        "id": "d6_13",
        "concept": "Image Tagging & Deployment Strategies",
        "q": "Why is deploying Docker images tagged `:latest` to Kubernetes (`image: myrepo/api:latest`) a major production anti-pattern?",
        "options": [
          "`:latest` is mutable — rollbacks become impossible, different nodes can accidentally pull different versions during autoscaling, and Kubernetes may skip pulling if `imagePullPolicy` isn't `Always`",
          "Docker Hub charges extra for `:latest` tags",
          "Kubernetes refuses to start containers tagged `:latest`",
          "`:latest` images are always uncompressed"
        ],
        "answer": 0,
        "explanation": "Always tag production images with immutable Git commit SHAs (e.g., `v1.4.2-a9f3c1e`) or image digests (`@sha256:...`) and enable ECR tag immutability!"
      },
      {
        "id": "d6_14",
        "concept": "Image Tagging & Deployment Strategies",
        "q": "Compare **Rolling Update**, **Blue-Green**, and **Canary** deployment strategies.",
        "options": [
          "Rolling replaces pods gradually in-place; Blue-Green runs two full identical environments and flips traffic instantaneously (instant rollback, 2x temp cost); Canary shifts a small % of traffic (e.g., 5% -> 25% -> 100%) to validate metrics before full rollout",
          "Blue-Green requires zero extra compute; Rolling Update requires 2x compute",
          "Canary deletes all old pods before starting new ones",
          "Rolling Update does not work in Kubernetes"
        ],
        "answer": 0,
        "explanation": "Pick the strategy by risk & budget: Rolling for standard stateless updates, Blue-Green for instant cutover/rollback, Canary (Argo Rollouts / ALB weighted target groups) for high-risk payments/APIs."
      },
      {
        "id": "d6_15",
        "concept": "Image Tagging & Deployment Strategies",
        "q": "What is the 'Build Once, Deploy Many' principle in CI/CD?",
        "options": [
          "Build and scan ONE immutable container image artifact per commit, then promote that exact same image across Dev -> Staging -> Prod changing ONLY external config/env vars",
          "Rebuild the Docker image freshly from source inside Production",
          "Deploy all environments simultaneously on every commit",
          "Only run unit tests once per week"
        ],
        "answer": 0,
        "explanation": "Rebuilding per environment risks pulling a different transitive npm/pip dependency in prod than what passed QA in staging."
      },
      {
        "id": "d6_16",
        "concept": "Image Tagging & Deployment Strategies",
        "q": "How do you safely execute a backward-incompatible database schema change (like renaming a column) inside an automated zero-downtime CI/CD pipeline?",
        "options": [
          "Use the **Expand-and-Contract** pattern across 2 deploys: Deploy 1 adds the new column & dual-writes while keeping the old column; Deploy 2 switches reads to new column and later drops the old column",
          "Run `ALTER TABLE RENAME COLUMN` directly before deploying app code",
          "Shut down production for 2 hours on every migration",
          "Store database schemas inside Docker volumes"
        ],
        "answer": 0,
        "explanation": "During a rolling update, old and new app pods run side-by-side against the SAME DB! Expand-and-Contract prevents old pods from crashing mid-rollout."
      },
      {
        "id": "d6_17",
        "concept": "Image Tagging & Deployment Strategies",
        "q": "What is the difference between **Continuous Delivery** and **Continuous Deployment**?",
        "options": [
          "Continuous Delivery automates everything up to a production-ready artifact with a manual approval click to deploy to prod; Continuous Deployment pushes every passing commit straight to prod with zero human click",
          "Continuous Delivery only builds code; Continuous Deployment only runs unit tests",
          "They are exact synonyms",
          "Continuous Deployment uses Jenkins; Continuous Delivery uses GitHub Actions"
        ],
        "answer": 0,
        "explanation": "Most financial/ERP systems practice Continuous Delivery (automated through staging + approval gate for prod), while high-maturity SaaS teams use Continuous Deployment with automated canary rollback."
      },
      {
        "id": "d6_18",
        "concept": "Image Tagging & Deployment Strategies",
        "q": "How do you speed up slow 12-minute Docker builds inside CI/CD pipelines?",
        "options": [
          "Enable Docker BuildKit with remote registry layer caching (`--cache-from` / GitHub Actions cache), optimize Dockerfile layer order, use `.dockerignore`, and run tests in parallel",
          "Disable unit tests and security scans",
          "Remove multi-stage builds",
          "Always pass `--no-cache` on every run"
        ],
        "answer": 0,
        "explanation": "BuildKit remote cache (`type=gha` or ECR registry cache) persists layer caches across ephemeral CI runners, often cutting build times by 60–80%."
      },
      {
        "id": "d6_19",
        "concept": "Git Workflows & Incident Recovery",
        "q": "What is the exact difference between `git merge` and `git rebase`?",
        "options": [
          "`git merge` preserves exact branching history with a merge commit; `git rebase` replays your feature commits sequentially on top of the target branch for a clean linear history (never rebase shared `main`!)",
          "`git rebase` deletes all commit messages",
          "`git merge` rewrites commit SHAs on `main`",
          "Both produce the exact same commit graph"
        ],
        "answer": 0,
        "explanation": "Rebasing a shared branch (`main`) rewrites public history and breaks teammates' repos. Rebase your local feature branch; merge/squash-merge into `main`."
      },
      {
        "id": "d6_20",
        "concept": "Git Workflows & Incident Recovery",
        "q": "A broken commit was already pushed to `main` and deployed to production. Should you use `git revert <sha>` or `git reset --hard HEAD~1 && git push --force`?",
        "options": [
          "`git revert <sha>` — it safely creates a new inverse commit preserving audit history without force-pushing or breaking teammates' branches",
          "`git reset --hard` + `--force` because it hides the mistake from Git history",
          "Delete the GitHub repository and re-upload",
          "`git stash` on `main`"
        ],
        "answer": 0,
        "explanation": "Never force-push to protected `main`. `git revert` is non-destructive, auditable, and cleanly triggers your CI/CD rollback pipeline."
      },
      {
        "id": "d6_21",
        "concept": "Git Workflows & Incident Recovery",
        "q": "An engineer accidentally committed an AWS Secret Key to a Git repo and pushed it, then removed the key in a second commit. Is the repo safe now?",
        "options": [
          "NO — the secret STILL lives forever in the first commit's Git history! You must IMMEDIATELY revoke/rotate the AWS key in IAM first, then scrub Git history (`git filter-repo` / BFG)",
          "Yes — removing it in the second commit erases it from GitHub",
          "Yes — if the repository is private, AWS keys cannot be exploited",
          "Running `git revert` removes the key from Git history"
        ],
        "answer": 0,
        "explanation": "Always assume any pushed secret is compromised within seconds: 1) Revoke/rotate immediately, 2) Audit CloudTrail for unauthorized usage, 3) Purge history and add Gitleaks pre-commit/CI checks."
      },
      {
        "id": "d6_22",
        "concept": "Git Workflows & Incident Recovery",
        "q": "You need to pull ONE urgent bug-fix commit (`abc1234`) from a `develop` branch onto `release/v2.1` without merging 30 other unfinished features. Which Git command do you use?",
        "options": [
          "git cherry-pick abc1234",
          "git merge develop",
          "git rebase --hard develop",
          "git pull --all"
        ],
        "answer": 0,
        "explanation": "`git cherry-pick <sha>` cleanly applies the diff of a single specific commit onto your current branch."
      },
      {
        "id": "d6_23",
        "concept": "Git Workflows & Incident Recovery",
        "q": "What is **Trunk-Based Development** and why do high-performing DevOps teams prefer it over heavy GitFlow?",
        "options": [
          "Developers merge small, short-lived feature branches (<1–2 days) frequently into `main` behind feature flags, eliminating painful week-long merge conflicts and enabling fast CI/CD",
          "All developers push directly to `main` with zero PR reviews or tests",
          "Every release creates 5 long-lived permanent branches",
          "It removes the need for Git tags"
        ],
        "answer": 0,
        "explanation": "Short-lived branches + automated PR checks + feature flags keep `main` always deployable and shrink lead time for changes (DORA metric)."
      },
      {
        "id": "d6_24",
        "concept": "Git Workflows & Incident Recovery",
        "q": "Which Git command performs a binary search through commit history to quickly pinpoint the exact commit that introduced a regression bug?",
        "options": [
          "git bisect",
          "git blame",
          "git reflog",
          "git diff --stat"
        ],
        "answer": 0,
        "explanation": "`git bisect start`, `git bisect bad`, `git bisect good <old-sha>` finds the breaking commit in O(log N) steps (even across 1,000 commits in ~10 steps!)."
      },
      {
        "id": "d6_25",
        "concept": "Pipeline Debugging & Architecture Tradeoffs",
        "q": "An interviewer asks: 'Most companies migrate FROM Jenkins TO GitHub Actions — why did you migrate FROM GitHub Actions TO Jenkins at Zibtek?' What is the strongest senior answer?",
        "options": [
          "Jenkins ran self-hosted inside our private AWS VPC with direct access to private EKS/registries without exposing endpoints publicly, avoided hosted-runner minute costs, and gave stage-by-stage logs + pod-status diagnostics",
          "Because GitHub Actions does not support Docker or Kubernetes",
          "Because Jenkins is newer than GitHub Actions",
          "Because our manager simply preferred Java"
        ],
        "answer": 0,
        "explanation": "Never sound defensive — frame tool choices around real engineering constraints: VPC-private network access, runner cost predictability, and unified stage troubleshooting."
      },
      {
        "id": "d6_26",
        "concept": "Pipeline Debugging & Architecture Tradeoffs",
        "q": "What is the difference between GitHub **Webhooks** and **Poll SCM** (`H/5 * * * *`) for triggering Jenkins builds?",
        "options": [
          "Webhooks are event-driven (GitHub pushes an instant HTTP trigger to Jenkins on commit/PR with zero wasted requests); Poll SCM wastes CPU/API quota checking Git repeatedly on a timer",
          "Poll SCM triggers instantly; Webhooks wait 5 minutes",
          "Webhooks only work on public repositories",
          "Poll SCM automatically merges Pull Requests"
        ],
        "answer": 0,
        "explanation": "Webhooks give instant CI feedback and avoid GitHub API rate limits (secure them with an HMAC webhook secret!)."
      },
      {
        "id": "d6_27",
        "concept": "Pipeline Debugging & Architecture Tradeoffs",
        "q": "Your Jenkins EKS deployment stage succeeds (`kubectl apply` exits 0), yet users see 502 errors because the new container crashed with `CrashLoopBackOff`. How do you make the pipeline FAIL automatically on bad pods?",
        "options": [
          "Add `kubectl rollout status deployment/<app> --timeout=180s` (or `helm upgrade --atomic --wait`) right after apply so the pipeline verifies pods actually reach Ready state and auto-rolls back on failure",
          "Add `sleep 5` after `kubectl apply`",
          "Check `docker build` exit code only",
          "Restart Jenkins after every deploy"
        ],
        "answer": 0,
        "explanation": "`kubectl apply` only confirms the API server accepted the YAML — NOT that pods started! Always gate deployments with `kubectl rollout status` or `helm --atomic`."
      },
      {
        "id": "d6_28",
        "concept": "Pipeline Debugging & Architecture Tradeoffs",
        "q": "What are the 4 DORA Metrics used by engineering leaders to measure DevOps & CI/CD health?",
        "options": [
          "Deployment Frequency, Lead Time for Changes, Change Failure Rate (CFR), and Mean Time to Restore (MTTR / Failed Deployment Recovery Time)",
          "Lines of Code, Story Points, CPU Utilization, and Uptime %",
          "Number of Jenkins Jobs, Docker Image Size, EC2 Count, and Ticket Velocity",
          "RAM Usage, Disk IOPS, Network Latency, and Error Count"
        ],
        "answer": 0,
        "explanation": "Knowing the 4 DORA metrics (2 speed + 2 stability) instantly signals mid-to-senior DevOps maturity in hiring manager rounds."
      },
      {
        "id": "d6_29",
        "concept": "Pipeline Debugging & Architecture Tradeoffs",
        "q": "Why should CI/CD pipelines fail builds on `CRITICAL`/`HIGH` container CVEs using Trivy ONLY when a fix exists (`--ignore-unfixed`), or with a defined policy?",
        "options": [
          "To prevent blocking urgent production hotfixes over unpatchable upstream OS advisories while still strictly blocking known exploitable vulnerabilities that have fixes available",
          "Because `--ignore-unfixed` fixes the vulnerabilities automatically",
          "Because Trivy cannot scan Docker images otherwise",
          "To skip scanning base OS packages completely"
        ],
        "answer": 0,
        "explanation": "Pragmatic DevSecOps balances real security risk reduction with developer velocity so engineers don't bypass security gates out of frustration."
      },
      {
        "id": "d6_30",
        "concept": "Pipeline Debugging & Architecture Tradeoffs",
        "q": "Your CI pipeline uploads build artifacts to AWS ECR, and `docker push` fails with `no basic auth credentials` or `403 Forbidden`. What is the cause?",
        "options": [
          "ECR authentication tokens expire every 12 hours — the pipeline must run `aws ecr get-login-password | docker login ...` (and its IAM role needs `ecr:GetAuthorizationToken` + `ecr:PutImage`)",
          "Docker Hub is down",
          "The Dockerfile is missing an `EXPOSE` instruction",
          "ECR does not support private images"
        ],
        "answer": 0,
        "explanation": "Unlike static Docker Hub passwords, AWS ECR uses short-lived 12-hour tokens retrieved dynamically via AWS CLI/STS before every push."
      }
    ]
  },
  "7": {
    "module": "Day 7: Monitoring (Prometheus/Grafana) & Backend SQL",
    "questions": [
      {
        "id": "d7_1",
        "concept": "Prometheus Architecture & Scraping",
        "q": "How does Prometheus collect metrics by default, and what is the benefit of this architecture?",
        "options": [
          "Pull model (HTTP scraping `/metrics` endpoints on targets periodically) — lets Prometheus easily detect down targets (`up == 0`) without overwhelming the monitoring server during traffic storms",
          "Push model (apps stream UDP packets continuously to Prometheus)",
          "SSH model (Prometheus SSHs into every pod every 15 seconds)",
          "Database trigger model (reads directly from RDS)"
        ],
        "answer": 0,
        "explanation": "Prometheus scrapes `/metrics` over HTTP. For short-lived batch jobs/CronJobs that exit before a scrape interval, Prometheus provides the **Pushgateway**."
      },
      {
        "id": "d7_2",
        "concept": "Prometheus Architecture & Scraping",
        "q": "Name the 4 core metric types in Prometheus and which one you should use to measure HTTP request count vs current memory usage.",
        "options": [
          "Counter, Gauge, Histogram, Summary — use Counter (monotonically increasing) for HTTP request count and Gauge (goes up/down) for current memory usage",
          "Integer, Float, String, Boolean",
          "Gauge for request count and Counter for memory usage",
          "Timer, Logger, Tracer, Alert"
        ],
        "answer": 0,
        "explanation": "Counters only go up (or reset to 0 on restart — handled by `rate()`); Gauges fluctuate freely (CPU, RAM, queue depth); Histograms bucket durations for accurate aggregated p95/p99 latency."
      },
      {
        "id": "d7_3",
        "concept": "Prometheus Architecture & Scraping",
        "q": "Why should you NEVER put unbounded high-cardinality values (like `user_id`, `email`, or `request_uuid`) as Prometheus metric labels?",
        "options": [
          "Every unique label combination creates a brand-new Time Series in Prometheus TSDB memory — high cardinality causes massive RAM spikes and crashes Prometheus with OOM!",
          "Prometheus labels only accept numbers",
          "Grafana refuses to render strings longer than 5 characters",
          "High cardinality slows down DNS lookups"
        ],
        "answer": 0,
        "explanation": "Classic SRE/Observability interview question! Keep metric labels low-cardinality (`service`, `status_code`, `method`, `namespace`); put high-cardinality IDs in structured logs or traces."
      },
      {
        "id": "d7_4",
        "concept": "Prometheus Architecture & Scraping",
        "q": "In Kubernetes (`kube-prometheus-stack`), what is the difference between `node-exporter`, `cAdvisor`, and `kube-state-metrics`?",
        "options": [
          "`node-exporter` exposes Linux host hardware/OS metrics; `cAdvisor` (built into kubelet) exposes container CPU/RAM/network usage; `kube-state-metrics` exposes K8s object states (desired vs ready replicas, CrashLoopBackOff, Pending pods)",
          "All three collect identical CPU metrics",
          "`kube-state-metrics` collects application SQL logs",
          "`node-exporter` runs only on the Control Plane"
        ],
        "answer": 0,
        "explanation": "Knowing which exporter supplies which metric shows genuine hands-on Kubernetes monitoring experience."
      },
      {
        "id": "d7_5",
        "concept": "Prometheus Architecture & Scraping",
        "q": "Why does Prometheus have a **ServiceMonitor** Custom Resource (CRD) when deployed via Prometheus Operator on Kubernetes?",
        "options": [
          "It lets teams declaratively specify which Kubernetes Services Prometheus should automatically discover and scrape using label selectors — without manually editing `prometheus.yml` on every new microservice",
          "It replaces Kubernetes Ingress",
          "It automatically restarts crashed pods",
          "It stores Grafana dashboard JSON files"
        ],
        "answer": 0,
        "explanation": "ServiceMonitors bring GitOps/declarative config to Prometheus scraping so new EKS services get monitored automatically."
      },
      {
        "id": "d7_6",
        "concept": "Prometheus Architecture & Scraping",
        "q": "Prometheus stores metrics locally in its TSDB (typically 15–30 days). Which open-source tools add long-term S3 storage and multi-cluster global querying on top of Prometheus?",
        "options": [
          "Thanos, Cortex, or Grafana Mimir (or AWS Managed Prometheus / AMP)",
          "NGINX and HAProxy",
          "Helm and Kustomize",
          "Terraform and Ansible"
        ],
        "answer": 0,
        "explanation": "Thanos/Mimir offload historical TSDB blocks to cheap Amazon S3 while deduplicating HA Prometheus pairs and offering a single global PromQL endpoint."
      },
      {
        "id": "d7_7",
        "concept": "PromQL & SRE Golden Signals",
        "q": "Why should you always wrap a Prometheus Counter (like `http_requests_total`) in `rate()` or `increase()` instead of plotting the raw counter?",
        "options": [
          "A raw counter only climbs forever (meaningless visually), whereas `rate()` calculates per-second velocity and automatically handles counter resets when pods restart",
          "`rate()` converts bytes into megabytes",
          "Raw counters cannot be graphed in Grafana",
          "`rate()` reduces Prometheus disk usage"
        ],
        "answer": 0,
        "explanation": "Use `rate(http_requests_total[5m])` for per-second graphs/alerts, and always ensure the range window (`[5m]`) is at least 4x your scrape interval."
      },
      {
        "id": "d7_8",
        "concept": "PromQL & SRE Golden Signals",
        "q": "Which PromQL expression correctly calculates the **95th percentile (p95) HTTP latency** across multiple replicas of a service?",
        "options": [
          "`histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))`",
          "`avg(http_request_duration_seconds)`",
          "`max(http_requests_total)`",
          "`count(up == 1) * 0.95`"
        ],
        "answer": 0,
        "explanation": "Memorize this pattern! Always aggregate histogram buckets with `sum(rate(..._bucket[5m])) by (le)` before passing to `histogram_quantile(0.95, ...)` — you can NEVER validly average pre-computed Summary quantiles across pods!"
      },
      {
        "id": "d7_9",
        "concept": "PromQL & SRE Golden Signals",
        "q": "Why do SREs monitor **p95 and p99 latency** instead of relying solely on **average (mean) latency**?",
        "options": [
          "Averages hide severe tail latency — 95% of requests could take 50ms while 5% of paying customers wait 8 seconds, yet the average looks deceptively healthy (~450ms)",
          "Average latency cannot be calculated in SQL or PromQL",
          "p99 is always lower than average latency",
          "Grafana deprecated average graphs"
        ],
        "answer": 0,
        "explanation": "Tail latency (p95/p99) directly reflects the worst user experiences and catches DB lock contention, GC pauses, and cold starts early."
      },
      {
        "id": "d7_10",
        "concept": "PromQL & SRE Golden Signals",
        "q": "What are the 4 Golden Signals of Monitoring (Google SRE), and what is the RED method for microservices?",
        "options": [
          "Golden Signals: Latency, Traffic, Errors, Saturation. RED Method: Rate, Errors, Duration",
          "Golden Signals: CPU, RAM, Disk, Swap. RED Method: Restart, Evict, Drain",
          "Golden Signals: Logs, Metrics, Traces, Alerts. RED Method: Read, Execute, Delete",
          "Golden Signals: Pods, Nodes, Services, Ingress"
        ],
        "answer": 0,
        "explanation": "Use RED (Rate, Errors, Duration) for request-driven APIs/microservices and USE (Utilization, Saturation, Errors) for hardware/infrastructure resources."
      },
      {
        "id": "d7_11",
        "concept": "PromQL & SRE Golden Signals",
        "q": "What is the exact difference between an **SLI**, an **SLO**, and an **SLA**?",
        "options": [
          "SLI = measured metric (e.g., 99.94% requests < 300ms); SLO = internal reliability target (e.g., 99.9% over 30 days -> defines Error Budget); SLA = external legal contract with customers/penalties (e.g., 99.5%)",
          "SLA is stricter than SLO; SLI is the legal contract",
          "SLO is the raw Prometheus query; SLI is the Grafana chart",
          "They are three names for uptime percentage"
        ],
        "answer": 0,
        "explanation": "SLOs drive engineering decisions via Error Budgets: if error budget is healthy, ship features fast; if burned out, freeze features and fix reliability."
      },
      {
        "id": "d7_12",
        "concept": "PromQL & SRE Golden Signals",
        "q": "How do you write a PromQL query to compute the **HTTP 5xx error rate percentage** over the last 5 minutes?",
        "options": [
          "`(sum(rate(http_requests_total{status=~\"5..\"}[5m])) / sum(rate(http_requests_total[5m]))) * 100`",
          "`sum(http_requests_total{status=\"500\"}) / 100`",
          "`rate(up == 0[5m]) * 100`",
          "`count(http_requests_total) - 500`"
        ],
        "answer": 0,
        "explanation": "Dividing the summed 5xx rate by total request rate gives a clean ratio (0–100%) that scales accurately regardless of traffic spikes."
      },
      {
        "id": "d7_13",
        "concept": "Alertmanager, Grafana & Structured Logging",
        "q": "In Prometheus Alerting Rules, what does `for: 5m` do?",
        "options": [
          "Requires the alert condition to stay continuously true for 5 minutes before firing to Alertmanager — preventing noisy false alarms from brief 10-second blips",
          "Sends a reminder Slack message every 5 minutes",
          "Deletes the alert rule after 5 minutes",
          "Auto-restarts the pod after 5 minutes"
        ],
        "answer": 0,
        "explanation": "`for: 5m` transitions an alert through `Pending` -> `Firing`, cutting alert fatigue drastically."
      },
      {
        "id": "d7_14",
        "concept": "Alertmanager, Grafana & Structured Logging",
        "q": "An entire AWS Availability Zone goes down, triggering 150 Pod-Down alerts AND 1 Cluster-Node-Down alert simultaneously. Which two Alertmanager features stop your phone from getting 151 separate pages?",
        "options": [
          "**Grouping** (bundles similar alerts into 1 notification) and **Inhibition** (suppresses downstream Pod alerts whenever a higher-severity Node/AZ-Down alert is already firing)",
          "PromQL `rate()` and Grafana Variables",
          "Pushgateway and ServiceMonitor",
          "Silences and Kubernetes Probes"
        ],
        "answer": 0,
        "explanation": "Grouping, Inhibition, Routing (critical -> PagerDuty, warning -> Slack), and Silences (planned maintenance) are Alertmanager's four superpowers."
      },
      {
        "id": "d7_15",
        "concept": "Alertmanager, Grafana & Structured Logging",
        "q": "Why is **Structured JSON Logging** with a **Correlation ID (`request_id`)** far better than plain text `console.log()` in production microservices (like your Mars Track ERP APIs)?",
        "options": [
          "Log aggregators (CloudWatch/Loki/ELK) can parse and filter JSON fields (`level`, `latency_ms`, `user_id`) instantly, and a Correlation ID traces a single user request across all microservices and DB queries",
          "JSON logs take 90% less disk space than plain text",
          "Linux kernel requires JSON for `journalctl`",
          "Plain text logs cannot be collected in Kubernetes"
        ],
        "answer": 0,
        "explanation": "Structured JSON logging + request correlation IDs slash Mean Time to Diagnose (MTTD) during production outages."
      },
      {
        "id": "d7_16",
        "concept": "Alertmanager, Grafana & Structured Logging",
        "q": "What are the **Three Pillars of Observability** and how do they complement each other during an outage?",
        "options": [
          "**Metrics** tell you THAT something is broken (p99 latency spiked), **Traces** show WHERE time is spent across microservices/DB calls, and **Logs** explain WHY it failed (exact stack trace/error)",
          "Docker, Kubernetes, and Terraform",
          "CPU, Memory, and Disk",
          "CI, CD, and GitOps"
        ],
        "answer": 0,
        "explanation": "Metrics alert cheaply at scale; Traces pinpoint the slow hop; Logs deliver full error context."
      },
      {
        "id": "d7_17",
        "concept": "Alertmanager, Grafana & Structured Logging",
        "q": "Why should you version-control Grafana Dashboards as JSON (via ConfigMaps/GitOps sidecar) instead of only editing them manually in the Grafana UI?",
        "options": [
          "So dashboards are reproducible across dev/stage/prod, peer-reviewed in Git, and survive Grafana pod recreation without losing hours of visual work",
          "Grafana UI does not have a Save button",
          "JSON dashboards scrape Prometheus faster",
          "It is required to use HTTPS in Grafana"
        ],
        "answer": 0,
        "explanation": "Observability-as-Code keeps dashboards, alert rules, and Prometheus configs in Git right alongside application code."
      },
      {
        "id": "d7_18",
        "concept": "Alertmanager, Grafana & Structured Logging",
        "q": "When should an alert wake up an on-call engineer at 3 AM (Page) versus send a daytime Slack ticket?",
        "options": [
          "Page ONLY on **symptom-based**, user-impacting issues that require immediate human action (e.g., 5xx spike / SLO burn); route non-urgent cause-based warnings (e.g., disk at 75%) to daytime Slack/Jira",
          "Page on every CPU spike above 60%",
          "Page on every single container restart even if replicas stay healthy",
          "Never configure pages for production"
        ],
        "answer": 0,
        "explanation": "Alerting on symptoms (user pain / SLO burn rate) rather than noisy low-level causes prevents on-call burnout."
      },
      {
        "id": "d7_19",
        "concept": "SQL Query Optimization & Indexing",
        "q": "What is the very first diagnostic SQL command you run on a slow ERP transaction query in PostgreSQL/MySQL before adding any index?",
        "options": [
          "`EXPLAIN ANALYZE <query>` (inspects the real execution plan, actual row counts, Seq Scans vs Index Scans, and join costs)",
          "`VACUUM FULL`",
          "`DROP INDEX ALL`",
          "`SELECT COUNT(*)`"
        ],
        "answer": 0,
        "explanation": "`EXPLAIN ANALYZE` shows whether the query planner is doing expensive Sequential (Full Table) Scans, Hash Joins, or Disk Sorts — never guess indexes blindly!"
      },
      {
        "id": "d7_20",
        "concept": "SQL Query Optimization & Indexing",
        "q": "You created a composite B-Tree index on `(tenant_id, status, created_at)`. Which `WHERE` clause can efficiently use this index via the **Leftmost Prefix Rule**?",
        "options": [
          "`WHERE tenant_id = 42 AND status = 'PAID'` (uses leading columns from left to right)",
          "`WHERE created_at > '2026-01-01'` alone",
          "`WHERE status = 'PAID'` alone",
          "`WHERE LOWER(tenant_id) = '42'`"
        ],
        "answer": 0,
        "explanation": "B-Tree composite indexes work left-to-right! Queries skipping the leading column (`tenant_id`) or wrapping indexed columns in functions (`LOWER(col)`) usually fall back to full table scans."
      },
      {
        "id": "d7_21",
        "concept": "SQL Query Optimization & Indexing",
        "q": "Why shouldn't you blindly add an index to EVERY single column in a high-write financial transactions table?",
        "options": [
          "Every `INSERT`, `UPDATE`, and `DELETE` must also update every B-Tree index — over-indexing degrades write throughput, increases lock contention, and bloats disk/buffer-pool RAM",
          "Relational databases allow a maximum of 2 indexes per table",
          "Indexes slow down `SELECT` queries",
          "Indexes disable foreign key constraints"
        ],
        "answer": 0,
        "explanation": "Indexes trade write speed and storage for faster reads. Index selectively based on actual slow query patterns and column selectivity."
      },
      {
        "id": "d7_22",
        "concept": "SQL Query Optimization & Indexing",
        "q": "What is the **N+1 Query Problem** in backend REST APIs, and how do you fix it?",
        "options": [
          "Running 1 query to fetch N parent records (e.g., 100 invoices) followed by N separate DB queries inside a loop to fetch each record's line items (101 round trips); fix with a single `JOIN` or `WHERE invoice_id IN (...)` batch query",
          "Having N+1 read replicas in RDS",
          "Returning N+1 HTTP headers in Express.js",
          "Opening N+1 TCP ports on NGINX"
        ],
        "answer": 0,
        "explanation": "Eliminating N+1 queries and replacing `SELECT *` with indexed targeted columns routinely slashes ERP API latency by 25–80%."
      },
      {
        "id": "d7_23",
        "concept": "SQL Query Optimization & Indexing",
        "q": "Why can running a standard `CREATE INDEX idx_orders ON orders(created_at);` on a busy 50-million-row production PostgreSQL table cause an outage, and what is the safe command?",
        "options": [
          "Standard `CREATE INDEX` locks the table against writes (`INSERT`/`UPDATE`/`DELETE`) until finished! Use `CREATE INDEX CONCURRENTLY` to build the index online without blocking production writes",
          "`CREATE INDEX` deletes duplicate rows automatically",
          "PostgreSQL reboots after index creation",
          "It disables Read Replicas permanently"
        ],
        "answer": 0,
        "explanation": "Knowing `CREATE INDEX CONCURRENTLY` (PostgreSQL) / `ALGORITHM=INPLACE, LOCK=NONE` (MySQL) is a massive differentiator for DevOps+Backend engineers!"
      },
      {
        "id": "d7_24",
        "concept": "SQL Query Optimization & Indexing",
        "q": "What is a **Covering Index** (Index-Only Scan) in SQL optimization?",
        "options": [
          "An index that includes all columns needed by `WHERE` and `SELECT` (e.g., via `INCLUDE`), allowing the DB to answer the query directly from the index without touching the main table heap!",
          "An index that covers all tables in a database",
          "A full table scan cached in Redis",
          "An index automatically created on JSON blobs"
        ],
        "answer": 0,
        "explanation": "Index-Only Scans eliminate random heap I/O lookups and dramatically accelerate hot ERP summary and financial reporting endpoints."
      },
      {
        "id": "d7_25",
        "concept": "Backend APIs, Idempotency & Reliability",
        "q": "Why must payment/financial REST API endpoints (like `POST /api/payments`) implement **Idempotency Keys**?",
        "options": [
          "So if a client or load balancer retries a timed-out request with the same `Idempotency-Key`, the server returns the original result instead of charging the customer twice",
          "To compress HTTP responses with gzip",
          "To bypass JWT authentication",
          "To speed up DNS resolution"
        ],
        "answer": 0,
        "explanation": "In distributed systems, network timeouts happen AFTER the server commits a transaction. Idempotency keys guarantee safe retries."
      },
      {
        "id": "d7_26",
        "concept": "Backend APIs, Idempotency & Reliability",
        "q": "In your Mars Track experience building a reusable global API architecture across ~800 REST endpoints, what is the biggest architectural win of centralizing validation, auth middleware, and error formatting?",
        "options": [
          "Consistent security/RBAC enforcement, uniform HTTP status/error schemas, zero duplicated boilerplate across 800 endpoints, and drastically faster debugging via centralized structured logging",
          "It removes the need for a database",
          "It combines all 800 endpoints into one single URL",
          "It eliminates the need for automated testing"
        ],
        "answer": 0,
        "explanation": "Centralized middleware ensures a bug fix or security patch (like RBAC validation) protects all 800 endpoints simultaneously."
      },
      {
        "id": "d7_27",
        "concept": "Backend APIs, Idempotency & Reliability",
        "q": "Why is **Connection Pooling** mandatory between Node.js/Python backend pods and PostgreSQL/MySQL?",
        "options": [
          "Opening a brand-new TCP + TLS + DB auth handshake per HTTP request is slow and exhausts DB RAM/connections; a pool reuses persistent warm connections safely within a capped limit",
          "Connection pooling encrypts SQL queries with AES-256",
          "Node.js cannot connect to PostgreSQL without a pool",
          "Pools automatically create database indexes"
        ],
        "answer": 0,
        "explanation": "Size your pool carefully: `(pod_replicas * pool_size_per_pod)` must stay safely below RDS `max_connections` (or use RDS Proxy)."
      },
      {
        "id": "d7_28",
        "concept": "Backend APIs, Idempotency & Reliability",
        "q": "What is the **Circuit Breaker** pattern in microservices architecture?",
        "options": [
          "When a downstream dependency repeatedly fails or times out, the circuit 'opens' to fail fast (or return fallback) instead of piling up hanging threads and cascading the outage across all services",
          "Shutting down EC2 instances when AWS budget hits 80%",
          "Blocking suspicious IPs in AWS WAF",
          "Restarting pods via Liveness Probes"
        ],
        "answer": 0,
        "explanation": "Circuit breakers + strict timeouts + exponential backoff with jitter prevent cascading failures across distributed services."
      },
      {
        "id": "d7_29",
        "concept": "Backend APIs, Idempotency & Reliability",
        "q": "Which HTTP status codes should an API return for: (a) missing/invalid auth token, (b) valid token but insufficient RBAC role, and (c) rate limit exceeded?",
        "options": [
          "(a) `401 Unauthorized`, (b) `403 Forbidden`, (c) `429 Too Many Requests`",
          "(a) `403 Forbidden`, (b) `401 Unauthorized`, (c) `500 Internal Server Error`",
          "(a) `404 Not Found`, (b) `400 Bad Request`, (c) `502 Bad Gateway`",
          "(a) `503 Service Unavailable`, (b) `401 Unauthorized`, (c) `408 Timeout`"
        ],
        "answer": 0,
        "explanation": "401 = Who are you? (AuthN failed). 403 = I know who you are, you aren't allowed (AuthZ/RBAC failed). 429 = Slow down (Rate limit)."
      },
      {
        "id": "d7_30",
        "concept": "Backend APIs, Idempotency & Reliability",
        "q": "What does **Cache-Aside (Lazy Loading)** with Redis do when an API requests a frequently read ERP lookup record?",
        "options": [
          "App checks Redis first -> on Cache Hit returns immediately; on Cache Miss reads from RDS, writes result into Redis with a TTL, and returns it",
          "App writes every query to Redis and never uses RDS",
          "RDS pushes every row change straight into the browser",
          "Redis automatically replaces SQL JOINs"
        ],
        "answer": 0,
        "explanation": "Cache-Aside offloads repetitive read traffic from RDS while staying resilient (if Redis restarts, the app gracefully falls back to RDS)."
      }
    ]
  }
};
