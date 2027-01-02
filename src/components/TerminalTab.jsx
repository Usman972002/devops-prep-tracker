import React, { useState, useRef, useEffect } from 'react';
import { Terminal, RotateCcw, HelpCircle } from 'lucide-react';

const TOOL_PRESETS = {
  Linux: [
    'ls -la',
    'pwd',
    'df -h',
    'df -i',
    'free -m',
    'ps aux',
    'ss -tulpn',
    'lsof +L1',
    'journalctl -u nginx -n 5',
    'nginx -t',
    'awk \'$9==500 {print $1}\' /var/log/nginx/access.log'
  ],
  Kubernetes: [
    'kubectl get nodes',
    'kubectl get pods -n prod',
    'kubectl get deploy,svc,ing -n prod',
    'kubectl describe pod payments-api-7f8b -n prod',
    'kubectl logs payments-api-7f8b -n prod --previous',
    'kubectl scale deploy/payments-api --replicas=4 -n prod',
    'kubectl apply -f k8s/deployment.yaml',
    'kubectl rollout status deploy/payments-api -n prod',
    'kubectl get endpoints,netpol,sa -n prod'
  ],
  Docker: [
    'docker ps',
    'docker images',
    'docker build -t usman/payments-api:v2 .',
    'docker run -d --name redis-cache -p 6379:6379 redis:7-alpine',
    'docker logs payments-api',
    'docker network ls',
    'docker volume ls',
    'docker stats --no-stream',
    'docker system prune -af'
  ],
  Terraform: [
    'terraform init',
    'terraform fmt -check',
    'terraform validate',
    'terraform plan',
    'terraform apply -auto-approve',
    'terraform state list',
    'terraform output',
    'terraform workspace list',
    'terraform force-unlock a94f2b1c'
  ],
  'AWS CLI': [
    'aws sts get-caller-identity',
    'aws ec2 describe-vpcs',
    'aws ec2 describe-instances',
    'aws eks list-clusters',
    'aws eks update-kubeconfig --region ap-south-1 --name zibtek-prod-eks',
    'aws s3 ls',
    'aws rds describe-db-instances',
    'aws iam list-roles'
  ],
  'Helm & ArgoCD': [
    'helm list -A',
    'helm template payments ./charts/payments -f values-prod.yaml',
    'helm upgrade --install payments ./charts/payments -n prod --atomic',
    'helm rollback payments 1 -n prod',
    'argocd app list',
    'argocd app diff orders-prod',
    'argocd app sync orders-prod'
  ],
  'Git & DevSecOps': [
    'git status',
    'git log --oneline -n 5',
    'git branch -a',
    'gitleaks detect --source .',
    'trivy image usman/payments-api:v2',
    'trivy config ./terraform'
  ],
  'Python & PromQL': [
    'python3 scripts/find_unused_ebs.py',
    'python3 scripts/check_health.py',
    'promql rate(http_requests_total[5m])',
    'promql histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))'
  ]
};

const INITIAL_FS = {
  '/home/usman': ['Dockerfile', 'k8s/', 'terraform/', 'charts/', 'scripts/', 'Jenkinsfile', 'README.md'],
  '/home/usman/k8s': ['deployment.yaml', 'service.yaml', 'ingress.yaml', 'networkpolicy.yaml'],
  '/home/usman/terraform': ['main.tf', 'variables.tf', 'backend.tf', 'outputs.tf'],
  '/home/usman/scripts': ['find_unused_ebs.py', 'check_health.py'],
  '/var/log/nginx': ['access.log', 'error.log']
};

const FILE_CONTENTS = {
  Dockerfile: `FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .

FROM node:20-alpine
RUN addgroup -S app && adduser -S app -G app
WORKDIR /app
COPY --from=builder /app ./
USER app
EXPOSE 3000
CMD ["node", "server.js"]`,
  Jenkinsfile: `pipeline {
  agent { kubernetes { yamlFile 'ci/agent-pod.yaml' } }
  stages {
    stage('Test & Scan') { steps { sh 'npm test && trivy fs .' } }
    stage('Build & Push ECR') { steps { sh 'docker build -t $ECR_REPO:$GIT_COMMIT . && docker push $ECR_REPO:$GIT_COMMIT' } }
    stage('Deploy EKS') { steps { sh 'kubectl apply -f k8s/ && kubectl rollout status deploy/payments-api -n prod --timeout=180s' } }
  }
  post { always { cleanWs() } }
}`,
  'k8s/deployment.yaml': `apiVersion: apps/v1
kind: Deployment
metadata:
  name: payments-api
  namespace: prod
spec:
  replicas: 3
  strategy: { type: RollingUpdate, rollingUpdate: { maxUnavailable: 0, maxSurge: 1 } }
  selector: { matchLabels: { app: payments-api } }
  template:
    metadata: { labels: { app: payments-api } }
    spec:
      serviceAccountName: payments-sa
      containers:
        - name: api
          image: 123456789012.dkr.ecr.ap-south-1.amazonaws.com/payments-api:v2.4.1
          ports: [{ containerPort: 3000 }]
          resources: { requests: { cpu: 100m, memory: 256Mi }, limits: { cpu: 500m, memory: 512Mi } }
          readinessProbe: { httpGet: { path: /health, port: 3000 }, initialDelaySeconds: 5 }
          lifecycle: { preStop: { exec: { command: ["/bin/sh", "-c", "sleep 10"] } } }`,
  'terraform/backend.tf': `terraform {
  required_version = "~> 1.9"
  backend "s3" {
    bucket       = "usman-prod-tfstate-ap-south-1"
    key          = "prod/eks/terraform.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }
}`,
  'terraform/main.tf': `module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "~> 5.13"
  name    = "zibtek-prod-vpc"
  cidr    = "10.0.0.0/16"
  azs     = ["ap-south-1a", "ap-south-1b"]
  enable_nat_gateway = true
}`,
  'scripts/find_unused_ebs.py': `import boto3
ec2 = boto3.client('ec2', region_name='ap-south-1')
paginator = ec2.get_paginator('describe_volumes')
for page in paginator.paginate(Filters=[{'Name': 'status', 'Values': ['available']}]):
    for vol in page['Volumes']:
        print(f"Unused EBS: {vol['VolumeId']} | {vol['Size']}GiB | {vol['VolumeType']}")`,
  '/var/log/nginx/access.log': `10.0.1.14 - - [02/Jan/2027:10:12:01] "POST /api/pay HTTP/1.1" 500 184
10.0.1.14 - - [02/Jan/2027:10:12:03] "POST /api/pay HTTP/1.1" 500 184
10.0.1.89 - - [02/Jan/2027:10:12:04] "GET /api/orders HTTP/1.1" 200 1420
10.0.1.22 - - [02/Jan/2027:10:12:05] "POST /api/pay HTTP/1.1" 500 184`
};

const ALL_AUTOCOMPLETE = Object.values(TOOL_PRESETS).flat().concat([
  'cat Dockerfile',
  'cat Jenkinsfile',
  'cat k8s/deployment.yaml',
  'cat terraform/backend.tf',
  'cat scripts/find_unused_ebs.py',
  'cd k8s',
  'cd terraform',
  'cd ..',
  'mkdir demo',
  'touch notes.txt',
  'help',
  'clear',
  'uname -a',
  'whoami',
  'dig +short cloudwithusman.online',
  'curl -I https://api.cloudwithusman.online/health'
]);

const BANNER = [
  {
    type: 'system',
    text: `╔════════════════════════════════════════════════════════════════════════════════╗
║  DEVOPS & AWS MULTI-TOOL INTERACTIVE PRACTICE SHELL  (usman@eks-prod-hyd)     ║
║  Supports: Linux/Bash · kubectl · docker · terraform · aws · helm · argocd ·  ║
║            git · trivy · gitleaks · python3 · promql   (Tab = Autocomplete)   ║
╚════════════════════════════════════════════════════════════════════════════════╝`
  },
  {
    type: 'meta',
    text: 'Pick any tool pill above to insert commands or type freely below. Stateful workspace: `cd`, `mkdir`, `kubectl scale`, `docker run`, `terraform apply`, `argocd sync` actually update live state! Type `help` anytime.'
  }
];

export default function TerminalTab() {
  const [selectedTool, setSelectedTool] = useState('Linux');
  const [cwd, setCwd] = useState('/home/usman');
  const [fs, setFs] = useState(INITIAL_FS);
  const [replicas, setReplicas] = useState(3);
  const [containers, setContainers] = useState([
    { id: 'c81a4f2b', name: 'payments-api', image: 'usman/payments-api:v1', status: 'Up 3 hours', ports: '127.0.0.1:3000->3000/tcp' },
    { id: 'f492d10a', name: 'nginx-proxy', image: 'nginx:1.27-alpine', status: 'Up 3 hours', ports: '0.0.0.0:80->80/tcp' }
  ]);
  const [tfApplied, setTfApplied] = useState(false);
  const [argoSynced, setArgoSynced] = useState(false);

  const [logs, setLogs] = useState(BANNER);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [histIdx, setHistIdx] = useState(-1);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const resetSandbox = () => {
    setCwd('/home/usman');
    setFs(INITIAL_FS);
    setReplicas(3);
    setTfApplied(false);
    setArgoSynced(false);
    setContainers([
      { id: 'c81a4f2b', name: 'payments-api', image: 'usman/payments-api:v1', status: 'Up 3 hours', ports: '127.0.0.1:3000->3000/tcp' },
      { id: 'f492d10a', name: 'nginx-proxy', image: 'nginx:1.27-alpine', status: 'Up 3 hours', ports: '0.0.0.0:80->80/tcp' }
    ]);
    setLogs(BANNER);
  };

  const evaluateCommand = (raw) => {
    const cmd = raw.trim();
    if (!cmd) return;
    setHistory((prev) => [cmd, ...prev]);
    setHistIdx(-1);

    if (cmd === 'clear') {
      setLogs([]);
      return;
    }

    const promptPrefix = `usman@eks-prod-hyd:${cwd.replace('/home/usman', '~')}$ ${cmd}`;
    let out = '';
    let outType = 'output';

    // === HELP ===
    if (cmd === 'help') {
      out = `SUPPORTED MULTI-TOOL ENVIRONMENTS:
  • Linux & Bash:  ls, cd, pwd, mkdir, touch, cat <file>, df -h, df -i, free -m, ps aux,
                   top, ss -tulpn, lsof +L1, journalctl, nginx -t, dig, curl, awk, uname -a
  • Kubernetes:    kubectl get nodes/pods/deploy/svc/ing/endpoints/netpol/sa,
                   kubectl describe, kubectl logs, kubectl scale, kubectl apply, kubectl rollout
  • Docker:        docker ps, images, build, run, logs, network ls, volume ls, stats, system prune
  • Terraform:     terraform init, fmt, validate, plan, apply, state list, output, workspace, force-unlock
  • AWS CLI:       aws sts get-caller-identity, ec2 describe-vpcs/instances, eks list-clusters/update-kubeconfig,
                   s3 ls, rds describe-db-instances, iam list-roles
  • Helm/ArgoCD:   helm list/template/upgrade/rollback, argocd app list/diff/sync
  • Git/DevSecOps: git status/log/branch, gitleaks detect, trivy image/config
  • Python/PromQL: python3 scripts/find_unused_ebs.py, python3 scripts/check_health.py, promql <expr>`;
    }
    // === LINUX / BASH ===
    else if (cmd === 'pwd') {
      out = cwd;
    } else if (cmd === 'whoami') {
      out = 'usman (uid=1000, groups=devops,docker,eks-admin)';
    } else if (cmd === 'uname -a') {
      out = 'Linux eks-prod-hyd 6.8.0-aws #1 SMP x86_64 GNU/Linux';
    } else if (cmd === 'history') {
      out = history.slice(0, 15).reverse().map((h, i) => `  ${i + 1}  ${h}`).join('\n') || '(empty)';
    } else if (cmd === 'ls' || cmd.startsWith('ls ')) {
      const items = fs[cwd] || [];
      if (cmd.includes('-l')) {
        out = `total ${items.length * 4}\n` + items.map((f) => {
          const isDir = f.endsWith('/');
          return `${isDir ? 'drwxr-xr-x' : '-rw-r--r--'} 1 usman devops ${isDir ? '4096' : '1248'} Jan 02 10:30 ${f}`;
        }).join('\n');
      } else {
        out = items.join('   ');
      }
    } else if (cmd.startsWith('cd ')) {
      const target = cmd.slice(3).trim().replace(/\/$/, '');
      if (target === '~' || target === '') {
        setCwd('/home/usman');
      } else if (target === '..') {
        const parts = cwd.split('/').filter(Boolean);
        parts.pop();
        setCwd('/' + parts.join('/') || '/');
      } else {
        const candidate = target.startsWith('/') ? target : `${cwd}/${target}`;
        if (fs[candidate]) {
          setCwd(candidate);
        } else {
          out = `bash: cd: ${target}: No such directory (try: cd k8s, cd terraform, cd scripts, cd ..)`;
          outType = 'error';
        }
      }
    } else if (cmd.startsWith('mkdir ')) {
      const dir = cmd.slice(6).trim().replace(/\/$/, '');
      const full = `${cwd}/${dir}`;
      setFs((prev) => ({
        ...prev,
        [cwd]: [...new Set([...(prev[cwd] || []), `${dir}/`])],
        [full]: []
      }));
      out = `Created directory: ${dir}/`;
      outType = 'success';
    } else if (cmd.startsWith('touch ')) {
      const file = cmd.slice(6).trim();
      setFs((prev) => ({
        ...prev,
        [cwd]: [...new Set([...(prev[cwd] || []), file])]
      }));
      out = `Created file: ${file}`;
      outType = 'success';
    } else if (cmd.startsWith('cat ')) {
      const target = cmd.slice(4).trim();
      const rel = cwd !== '/home/usman' ? `${cwd.replace('/home/usman/', '')}/${target}` : target;
      out = FILE_CONTENTS[target] || FILE_CONTENTS[rel] || `cat: ${target}: File exists (empty) or not found. Try: cat Dockerfile, cat k8s/deployment.yaml, cat terraform/backend.tf`;
    } else if (cmd.startsWith('echo ')) {
      out = cmd.slice(5).replace(/^["']|["']$/g, '');
    } else if (cmd === 'df -h') {
      out = `Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme0n1p1   50G   21G   29G  42% /
tmpfs           7.8G     0  7.8G   0% /dev/shm`;
    } else if (cmd === 'df -i') {
      out = `Filesystem       Inodes   IUsed   IFree IUse% Mounted on
/dev/nvme0n1p1  3276800  184210 3092590    6% /`;
    } else if (cmd === 'free -m') {
      out = `               total        used        free      shared  buff/cache   available
Mem:           15872        4820        3120         210        7932       10610
Swap:           2048           0        2048`;
    } else if (cmd === 'ps aux' || cmd === 'top') {
      out = `USER       PID %CPU %MEM    VSZ   RSS STAT START   COMMAND
root         1  0.0  0.1 168420 11240 Ss   08:00   /sbin/init
usman      918  2.4  1.8 942100 28410 Ssl  08:12   node server.js
www-data   412  0.3  0.2  54210  8910 S    08:01   nginx: worker process
root      1104  1.1  2.9 182400 46200 Ssl  08:02   /usr/bin/containerd`;
    } else if (cmd.startsWith('ss ')) {
      out = `Netid  State   Local Address:Port   Peer Address:Port  Process
tcp    LISTEN  0.0.0.0:80           0.0.0.0:*          users:(("nginx",pid=412))
tcp    LISTEN  0.0.0.0:443          0.0.0.0:*          users:(("nginx",pid=412))
tcp    LISTEN  127.0.0.1:3000       0.0.0.0:*          users:(("node",pid=918))
tcp    LISTEN  127.0.0.1:9090       0.0.0.0:*          users:(("prometheus",pid=1402))`;
    } else if (cmd.startsWith('lsof')) {
      out = `COMMAND    PID   USER   FD   TYPE DEVICE    SIZE/OFF    NODE NAME
node       918  usman   14w   REG  259,1  1420912040  819422 /var/log/app-old.log (deleted)
[TIP] Deleted file still held open by PID 918 — reload/truncate to reclaim 1.4 GB!`;
    } else if (cmd.startsWith('journalctl')) {
      out = `Jan 02 10:11:02 eks-prod-hyd nginx[412]: 10.0.1.89 GET /health 200 OK (4ms)
Jan 02 10:11:45 eks-prod-hyd nginx[412]: Reloading configuration after nginx -t passed
Jan 02 10:12:01 eks-prod-hyd nginx[412]: Upstream pool healthy (3/3 EKS replicas active)`;
    } else if (cmd === 'nginx -t') {
      out = `nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration file /etc/nginx/nginx.conf test is successful`;
      outType = 'success';
    } else if (cmd.startsWith('awk') || cmd.startsWith('grep')) {
      out = `10.0.1.14  (2 occurrences of HTTP 500)
10.0.1.22  (1 occurrence of HTTP 500)`;
    } else if (cmd.startsWith('dig')) {
      out = `; ANSWER SECTION:
cloudwithusman.online.   300   IN   A   75.2.60.5
prep.cloudwithusman.online. 300 IN CNAME usman-devops-prep.netlify.app.`;
    } else if (cmd.startsWith('curl')) {
      out = `HTTP/2 200 OK
content-type: application/json
x-upstream-pod: payments-api-7f8b
{"status":"healthy","db":"connected","latency_ms":11}`;
      outType = 'success';
    }
    // === KUBERNETES (kubectl) ===
    else if (cmd.startsWith('kubectl')) {
      if (cmd.includes('get nodes')) {
        out = `NAME                                         STATUS   ROLES    AGE   VERSION
ip-10-0-11-42.ap-south-1.compute.internal    Ready    <none>   18d   v1.31.2-eks
ip-10-0-12-88.ap-south-1.compute.internal    Ready    <none>   18d   v1.31.2-eks`;
      } else if (cmd.includes('get pods')) {
        const podRows = Array.from({ length: replicas }, (_, i) =>
          `payments-api-7f8b-${i + 1}     1/1     Running   0          2d`
        ).join('\n');
        out = `NAME                      READY   STATUS    RESTARTS   AGE
${podRows}
erp-worker-5c1a-1         1/1     Running   0          5d
nginx-ingress-ctrl-9d2    1/1     Running   0          18d`;
      } else if (cmd.includes('get deploy')) {
        out = `NAME                           READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/payments-api   ${replicas}/${replicas}     ${replicas}            ${replicas}           18d
deployment.apps/erp-worker     1/1     1            1           18d

NAME                   TYPE        CLUSTER-IP      PORT(S)
service/payments-svc   ClusterIP   10.100.42.19    80/TCP -> 3000

NAME                        CLASS   HOSTS                        ADDRESS
ingress.networking/api-ing  alb     api.cloudwithusman.online    k8s-prod-alb-812.ap-south-1.elb.amazonaws.com`;
      } else if (cmd.includes('describe pod')) {
        out = `Name:         payments-api-7f8b-1
Namespace:    prod
ServiceAccount: payments-sa (IRSA: arn:aws:iam::123456789012:role/eks-payments-s3-role)
Status:       Running (Ready: True)
Limits:       cpu: 500m | memory: 512Mi
Requests:     cpu: 100m | memory: 256Mi
Readiness:    http-get http://:3000/health delay=5s timeout=1s
Events:       Normal  Scheduled -> Pulled -> Created -> Started (Zero restarts)`;
      } else if (cmd.includes('logs')) {
        out = `{"ts":"2027-01-02T10:14:02Z","level":"info","svc":"payments-api","msg":"Server listening on 0.0.0.0:3000"}
{"ts":"2027-01-02T10:14:05Z","level":"info","svc":"payments-api","msg":"PostgreSQL RDS pool initialized (max=20)"}
{"ts":"2027-01-02T10:14:12Z","level":"info","req_id":"req_98a1","path":"/health","status":200,"ms":3}`;
      } else if (cmd.includes('scale')) {
        const m = cmd.match(/--replicas=(\d+)/);
        const n = m ? Math.min(Math.max(parseInt(m[1], 10), 1), 10) : 4;
        setReplicas(n);
        out = `deployment.apps/payments-api scaled to ${n} replicas.\nRun \`kubectl get pods -n prod\` to see the updated pod count!`;
        outType = 'success';
      } else if (cmd.includes('apply')) {
        out = `deployment.apps/payments-api configured
service/payments-svc unchanged
ingress.networking.k8s.io/api-ing configured`;
        outType = 'success';
      } else if (cmd.includes('rollout status')) {
        out = `deployment "payments-api" successfully rolled out (${replicas}/${replicas} replicas ready — zero downtime verified!)`;
        outType = 'success';
      } else if (cmd.includes('rollout undo')) {
        out = `deployment.apps/payments-api rolled back to previous stable ReplicaSet`;
        outType = 'success';
      } else if (cmd.includes('endpoints') || cmd.includes('netpol') || cmd.includes('sa')) {
        out = `ENDPOINTS (payments-svc):  10.0.11.51:3000, 10.0.12.19:3000, 10.0.11.74:3000
NETWORKPOLICY:             allow-api-egress-dns (UDP/TCP 53 -> kube-system CoreDNS ALLOWED)
SERVICEACCOUNT:            payments-sa -> eks.amazonaws.com/role-arn: arn:aws:iam::123456789012:role/eks-payments-s3-role`;
      } else {
        out = `Executed: ${cmd}\n(Try: kubectl get pods -n prod, kubectl scale deploy/payments-api --replicas=5 -n prod, kubectl describe pod payments-api-7f8b -n prod)`;
      }
    }
    // === DOCKER ===
    else if (cmd.startsWith('docker')) {
      if (cmd.startsWith('docker ps')) {
        out = `CONTAINER ID   IMAGE                  STATUS        PORTS                        NAMES\n` +
          containers.map((c) => `${c.id}       ${c.image.padEnd(22)} ${c.status.padEnd(13)} ${c.ports.padEnd(28)} ${c.name}`).join('\n');
      } else if (cmd.includes('images')) {
        out = `REPOSITORY             TAG        IMAGE ID       SIZE
usman/payments-api     v2         a81c49d21f0b   84.2MB   (Multi-stage alpine non-root!)
nginx                  1.27-alp   91f0ab2c8110   42.8MB
redis                  7-alpine   4e91c7d82a01   39.1MB`;
      } else if (cmd.includes('build')) {
        out = `[+] Building 6.2s (12/12) FINISHED (BuildKit)
 => [builder 1/4] FROM docker.io/library/node:20-alpine
 => [builder 2/4] COPY package*.json ./  (CACHED)
 => [builder 3/4] RUN npm ci --only=production  (CACHED)
 => [stage-1 4/4] USER app
 => exporting to image -> usman/payments-api:v2 (84.2MB)`;
        outType = 'success';
      } else if (cmd.includes('run')) {
        const nameMatch = cmd.match(/--name\s+([^\s]+)/);
        const cname = nameMatch ? nameMatch[1] : `app-${containers.length + 1}`;
        setContainers((prev) => [
          ...prev,
          { id: Math.random().toString(16).slice(2, 10), name: cname, image: cmd.split(' ').pop(), status: 'Up 2 seconds', ports: 'mapped' }
        ]);
        out = `Started container "${cname}". Run \`docker ps\` to verify!`;
        outType = 'success';
      } else if (cmd.includes('logs')) {
        out = `[payments-api] Listening on 0.0.0.0:3000 | PID 1 (exec form — SIGTERM ready)`;
      } else if (cmd.includes('network ls')) {
        out = `NETWORK ID     NAME       DRIVER    SCOPE
9a2f18c7d101   bridge     bridge    local
4e821c0aa9b2   app-net    bridge    local   (User-defined DNS enabled!)
3b109c72f011   host       host      local`;
      } else if (cmd.includes('volume ls')) {
        out = `DRIVER    VOLUME NAME
local     pg_erp_data
local     prometheus_tsdb`;
      } else if (cmd.includes('stats')) {
        out = `CONTAINER     CPU %   MEM USAGE / LIMIT     MEM %
payments-api  1.84%   142MiB / 512MiB       27.7%
nginx-proxy   0.22%   18.4MiB / 128MiB      14.3%`;
      } else if (cmd.includes('prune')) {
        out = `Deleted stopped containers, dangling images & build cache.\nTotal reclaimed space: 3.42GB`;
        outType = 'success';
      } else {
        out = `Executed: ${cmd}`;
      }
    }
    // === TERRAFORM ===
    else if (cmd.startsWith('terraform')) {
      if (cmd.includes('init')) {
        out = `Initializing modules... (vpc, eks)
Initializing the backend... Successfully configured the backend "s3" (with native lockfile)!
Initializing provider plugins... hashicorp/aws v5.80.0 (locked in .terraform.lock.hcl)
Terraform has been successfully initialized!`;
        outType = 'success';
      } else if (cmd.includes('fmt')) {
        out = `All .tf files follow canonical HCL formatting (exit code 0).`;
        outType = 'success';
      } else if (cmd.includes('validate')) {
        out = `Success! The configuration is valid.`;
        outType = 'success';
      } else if (cmd.includes('plan')) {
        out = tfApplied
          ? `No changes. Your infrastructure matches the configuration.`
          : `Terraform will perform the following actions:
  + module.vpc.aws_vpc.this[0] (10.0.0.0/16)
  + module.vpc.aws_vpc_endpoint.s3 (Gateway Endpoint — $0 NAT cost!)
  + module.eks.aws_eks_cluster.this[0] (v1.31)
Plan: 3 to add, 0 to change, 0 to destroy.`;
      } else if (cmd.includes('apply')) {
        setTfApplied(true);
        out = `Acquiring state lock on S3 backend...
module.vpc.aws_vpc.this[0]: Creation complete [id=vpc-0a91f8c2]
module.eks.aws_eks_cluster.this[0]: Creation complete [id=zibtek-prod-eks]
Apply complete! Resources: 3 added, 0 changed, 0 destroyed.`;
        outType = 'success';
      } else if (cmd.includes('state list')) {
        out = `module.vpc.aws_vpc.this[0]
module.vpc.aws_subnet.private[0]
module.vpc.aws_subnet.private[1]
module.eks.aws_eks_cluster.this[0]
aws_rds_cluster.erp_prod`;
      } else if (cmd.includes('output')) {
        out = `eks_cluster_endpoint = "https://91A8C2.gr7.ap-south-1.eks.amazonaws.com"
vpc_id               = "vpc-0a91f8c2"
s3_endpoint_enabled  = true`;
      } else if (cmd.includes('workspace')) {
        out = `  default\n* prod`;
      } else if (cmd.includes('force-unlock')) {
        out = `Terraform state lock a94f2b1c has been successfully unlocked! Run \`terraform plan\` to verify zero drift.`;
        outType = 'success';
      } else {
        out = `Executed: ${cmd}`;
      }
    }
    // === AWS CLI ===
    else if (cmd.startsWith('aws')) {
      if (cmd.includes('sts')) {
        out = `{\n  "UserId": "AROA49X2K1:usman-devops",\n  "Account": "123456789012",\n  "Arn": "arn:aws:sts::123456789012:assumed-role/EKSAdminRole/usman-devops"\n}`;
      } else if (cmd.includes('describe-vpcs')) {
        out = `VPC_ID        CIDR          STATE      NAME
vpc-0a91f8c2  10.0.0.0/16   available  zibtek-prod-vpc (2 Public + 2 Private App + 2 Private DB subnets)`;
      } else if (cmd.includes('describe-instances')) {
        out = `INSTANCE_ID          TYPE       AZ           STATE    PRIVATE_IP
i-08a19c42f102b      t3.large   ap-south-1a  running  10.0.11.42 (eks-node-1)
i-09b77d21c908e      t3.large   ap-south-1b  running  10.0.12.88 (eks-node-2)`;
      } else if (cmd.includes('eks list-clusters')) {
        out = `{\n  "clusters": ["zibtek-prod-eks", "zibtek-staging-eks"]\n}`;
      } else if (cmd.includes('update-kubeconfig')) {
        out = `Updated context arn:aws:eks:ap-south-1:123456789012:cluster/zibtek-prod-eks in ~/.kube/config`;
        outType = 'success';
      } else if (cmd.includes('s3 ls')) {
        out = `2026-11-12 09:00:00 usman-prod-tfstate-ap-south-1
2026-12-01 14:22:10 zibtek-prod-invoices-private
2026-12-20 18:10:05 zibtek-loki-logs-archive`;
      } else if (cmd.includes('rds')) {
        out = `DB_IDENTIFIER   ENGINE          CLASS        MULTI_AZ   PUBLIC   STATUS
erp-prod-pg     postgres 16.4   db.r6g.large true       false    available (RDS Proxy attached)`;
      } else if (cmd.includes('iam list-roles')) {
        out = `EKSClusterRole | EKSNodeGroupRole | eks-payments-s3-role (IRSA) | GitHubActionsOIDCDeployRole`;
      } else {
        out = `AWS CLI executed: ${cmd}`;
      }
    }
    // === HELM & ARGOCD ===
    else if (cmd.startsWith('helm')) {
      if (cmd.includes('list')) {
        out = `NAME          NAMESPACE   REVISION   STATUS     CHART
payments      prod        4          deployed   payments-1.4.2
kube-prom     monitoring  2          deployed   kube-prometheus-stack-65.1.0`;
      } else if (cmd.includes('template')) {
        out = `--- # Rendered from charts/payments/templates/deployment.yaml (values-prod.yaml)\nkind: Deployment\nmetadata: { name: payments-api, namespace: prod }\nspec: { replicas: ${replicas} }`;
      } else if (cmd.includes('upgrade') || cmd.includes('install')) {
        out = `Release "payments" has been upgraded (Revision 5). --atomic health verification PASSED!`;
        outType = 'success';
      } else if (cmd.includes('rollback')) {
        out = `Rollback was a success! Happy Helming!`;
        outType = 'success';
      } else {
        out = `Helm executed: ${cmd}`;
      }
    } else if (cmd.startsWith('argocd')) {
      if (cmd.includes('list')) {
        out = `NAME          CLUSTER  NAMESPACE  STATUS                 HEALTH
orders-prod   in-clust prod       ${argoSynced ? 'Synced                ' : 'OutOfSync (drift!)    '} Healthy
payments-prod in-clust prod       Synced                 Healthy`;
      } else if (cmd.includes('diff')) {
        out = argoSynced
          ? 'No diff! Live EKS state matches Git main@8f31c9a.'
          : `===== apps/Deployment prod/orders =====\n- replicas: 4  (Git Desired)\n+ replicas: 1  (Manual kubectl drift detected!)`;
      } else if (cmd.includes('sync')) {
        setArgoSynced(true);
        out = `Synced orders-prod back to 4 replicas (Git main@8f31c9a) with automated selfHeal=true!`;
        outType = 'success';
      } else {
        out = `ArgoCD executed: ${cmd}`;
      }
    }
    // === GIT & DEVSECOPS ===
    else if (cmd.startsWith('git')) {
      if (cmd.includes('status')) {
        out = `On branch main\nYour branch is up to date with 'origin/main'.\nnothing to commit, working tree clean`;
      } else if (cmd.includes('log')) {
        out = `8f31c9a feat(eks): enable IRSA + ALB IP-mode ingress\n4d21a0e fix(ci): add trivy critical CVE gate & rollout status\n1a90c4b perf(sql): add composite index cutting ERP latency by 25%`;
      } else if (cmd.includes('branch')) {
        out = `* main\n  remotes/origin/main`;
      } else {
        out = `Git executed: ${cmd}`;
      }
    } else if (cmd.startsWith('gitleaks')) {
      out = `○ Gitleaks scanning repository...\n✓ 42 commits scanned — 0 hardcoded AWS keys or secrets leaked!`;
      outType = 'success';
    } else if (cmd.startsWith('trivy')) {
      if (cmd.includes('config')) {
        out = `terraform/main.tf (terraform) -> Tests: 18 (SUCCESSES: 18, FAILURES: 0 CRITICAL/HIGH)`;
        outType = 'success';
      } else {
        out = `usman/payments-api:v2 (alpine 3.20) -> Total: 0 CRITICAL, 0 HIGH, 2 LOW (Clean for prod ECR push!)`;
        outType = 'success';
      }
    }
    // === PYTHON & PROMQL ===
    else if (cmd.startsWith('python3') || cmd.startsWith('python ')) {
      if (cmd.includes('ebs')) {
        out = `Scanning ap-south-1 with boto3 paginator...\nUnused EBS: vol-0a881c42 | 100GiB | gp3 (~$8.80/mo savings)\nUnused EBS: vol-0f129b77 | 50GiB  | gp2 (~$5.70/mo savings)\nTotal recoverable waste: $14.50/mo`;
      } else {
        out = `Checking endpoints...\n[200 OK] https://api.cloudwithusman.online/health (14ms)\n[200 OK] https://cloudwithusman.online (22ms)\nSSL cert expires in 74 days.`;
        outType = 'success';
      }
    } else if (cmd.startsWith('promql')) {
      if (cmd.includes('histogram_quantile')) {
        out = `Query Result (p95 Latency across payments-api):\n  {service="payments-api", env="prod"} => 0.142s (142ms — within <300ms SLO!)`;
        outType = 'success';
      } else {
        out = `Query Result:\n  {service="payments-api", status="200"} => 184.6 req/sec\n  {service="payments-api", status="500"} => 0.12 req/sec (0.06% error rate)`;
      }
    } else {
      out = `bash: "${cmd}" is not recognized in this sandbox. Type \`help\` or click a tool command pill above (or press Tab to autocomplete).`;
      outType = 'error';
    }

    const entries = [{ type: 'input', text: promptPrefix }];
    if (out) entries.push({ type: outType, text: out });
    setLogs((prev) => [...prev, ...entries]);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      evaluateCommand(input);
      setInput('');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const q = input.trim().toLowerCase();
      if (!q) return;
      const match = ALL_AUTOCOMPLETE.find((c) => c.toLowerCase().startsWith(q));
      if (match) setInput(match);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.min(histIdx + 1, history.length - 1);
      if (history[next] !== undefined) {
        setHistIdx(next);
        setInput(history[next]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = histIdx - 1;
      if (next < 0) {
        setHistIdx(-1);
        setInput('');
      } else {
        setHistIdx(next);
        setInput(history[next]);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Slim Full-Width Multi-Tool Command Strip (No Left Sidebar!) */}
      <div className="bento-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {Object.keys(TOOL_PRESETS).map((tool) => (
              <button
                key={tool}
                onClick={() => setSelectedTool(tool)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  selectedTool === tool
                    ? 'bg-cyan-400 text-slate-950'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {tool}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => evaluateCommand('help')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10"
            >
              <HelpCircle className="w-3.5 h-3.5 text-cyan-400" /> Help
            </button>
            <button
              onClick={resetSandbox}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" /> Reset Shell
            </button>
          </div>
        </div>

        {/* Click-to-Run Practice Chips for Active Tool */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
          <span className="text-[10px] font-mono uppercase text-slate-500 mr-1">
            {selectedTool} Quick Practice:
          </span>
          {TOOL_PRESETS[selectedTool].map((c) => (
            <button
              key={c}
              onClick={() => {
                evaluateCommand(c);
                inputRef.current?.focus();
              }}
              className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-black/50 text-cyan-200 border border-white/10 hover:border-cyan-400/50 hover:text-white transition"
            >
              $ {c}
            </button>
          ))}
        </div>
      </div>

      {/* Full-Width Pure Interactive Terminal */}
      <div
        onClick={() => inputRef.current?.focus()}
        className="flex flex-col rounded-2xl border border-white/15 bg-[#05080f] overflow-hidden shadow-2xl cursor-text"
      >
        {/* Terminal Chrome */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-white/[0.04] border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80" />
            <span className="w-3 h-3 rounded-full bg-amber-400/80" />
            <span className="w-3 h-3 rounded-full bg-emerald-400/80" />
            <span className="ml-2 inline-flex items-center gap-1.5 text-xs font-mono text-slate-300">
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              usman@eks-prod-hyd:{cwd.replace('/home/usman', '~')} — Multi-Tool DevOps Shell
            </span>
          </div>
          <div className="text-[11px] font-mono text-slate-500 hidden sm:block">
            Tab = Autocomplete · ↑/↓ = History · Stateful EKS ({replicas} pods)
          </div>
        </div>

        {/* Output Buffer */}
        <div className="p-4 sm:p-5 font-mono text-xs sm:text-[13px] space-y-2.5 min-h-[430px] max-h-[540px] overflow-y-auto terminal-scanlines">
          {logs.map((entry, idx) => (
            <pre
              key={idx}
              className={`whitespace-pre-wrap leading-relaxed ${
                entry.type === 'system'
                  ? 'text-cyan-400 font-semibold'
                  : entry.type === 'input'
                  ? 'text-emerald-300 font-semibold'
                  : entry.type === 'success'
                  ? 'text-lime-300 bg-emerald-500/10 border border-emerald-500/25 rounded-lg p-2.5'
                  : entry.type === 'error'
                  ? 'text-rose-400'
                  : entry.type === 'meta'
                  ? 'text-slate-400'
                  : 'text-slate-200'
              }`}
            >
              {entry.text}
            </pre>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Live Input Prompt */}
        <div className="px-4 sm:px-5 py-3.5 bg-black/85 border-t border-white/10 flex items-center gap-2 font-mono text-xs sm:text-[13px]">
          <span className="text-emerald-400 font-semibold shrink-0">
            usman@eks-prod-hyd:{cwd.replace('/home/usman', '~')}$
          </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            placeholder="Type any Linux, kubectl, docker, terraform, aws, helm, argocd, git, trivy, python3 or promql command..."
            className="flex-1 bg-transparent text-white placeholder-slate-600 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
