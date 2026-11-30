# Complete Enterprise DevSecOps & GitOps Platform

A production-grade, fault-tolerant DevSecOps platform that takes a containerized Express.js microservice through the full deployment and observability lifecycle — powered by **Terraform**, **Ansible**, **K3s Kubernetes**, **ArgoCD**, **Jenkins**, **SonarQube**, **OWASP**, **Trivy**, **Prometheus**, and **Grafana**.

---

## 🏛️ Architecture Overview

The system architecture follows a decoupled **Shift-Left DevSecOps** and **Declarative GitOps** model:

```mermaid
graph TD
    subgraph SCM["1. Source Control"]
        Dev["Developer"]
        GH["GitHub Repository"]
    end

    subgraph CI["2. Jenkins CI Pipeline"]
        JCI["Jenkins CI Server"]
        OWASP["OWASP Dependency-Check"]
        Sonar["SonarQube SAST"]
        TrivyFS["Trivy Filesystem Scan"]
        DBuild["Docker Build Engine"]
        TrivyImg["Trivy Image Scan"]
        DReg["DockerHub Registry"]
    end

    subgraph CD["3. Jenkins CD Pipeline"]
        JCD["Jenkins CD Engine"]
        Manifest["Update K8s Manifest"]
        GHCD["GitOps Manifest Commit"]
    end

    subgraph GitOps["4. GitOps Delivery & K3s Cluster"]
        Argo["ArgoCD Controller"]
        K8s["K3s Cluster"]
        Pods["devops-app Workloads"]
    end

    subgraph Observability["5. Observability & Alerting"]
        Prom["Prometheus Server (9090)"]
        Graf["Grafana Dashboards (3000)"]
        AlertM["Alertmanager (9093)"]
        Email["Gmail Alerts"]
    end

    subgraph Infra["Foundations: Infrastructure as Code"]
        TF["Terraform (AWS VPC & EC2)"]
        Ans["Ansible (Cluster Provisioning)"]
    end

    %% SCM Flow
    Dev -->|git push / redeploy| GH

    %% CI Flow
    GH -->|Pull Source Code| JCI
    JCI -->|1. Dependency Scan| OWASP
    OWASP -->|2. Quality Gate| Sonar
    Sonar -->|3. Filesystem Scan| TrivyFS
    TrivyFS -->|4. Daemonless Build| DBuild
    DBuild -->|5. Image Scan| TrivyImg
    TrivyImg -->|6. Push Tagged Image| DReg

    %% CD Flow
    DReg -->|7. Trigger CD Job| JCD
    JCD -->|1. Update Image Tag| Manifest
    Manifest -->|2. Commit with skip-ci| GHCD

    %% GitOps Flow
    GHCD -->|Pull Manifests| Argo
    Argo -->|Sync & Reconcile| K8s
    K8s -->|Run Workloads| Pods

    %% Observability Flow
    Pods -->|Scrape Metrics| Prom
    Prom -->|Visual Dashboards| Graf
    Prom -->|Trigger Alerts| AlertM
    AlertM -->|Email Notifications| Email

    %% Infra Flow
    TF -->|Dynamic Inventory| Ans
    Ans -->|Configures Nodes| K8s
```

### ASCII Architecture Flow

```text
[Developer]
    │
    ▼ (git push / make redeploy)
[GitHub Repository]
    │
    ▼ (Pull Code)
[Jenkins CI Job: devops-ci-pipeline]
    │ ──► 1. OWASP Dependency-Check (CVE Analysis)
    │ ──► 2. SonarQube SAST & Quality Gate
    │ ──► 3. Trivy Filesystem & Secrets Scan
    │ ──► 4. Buildah Rootless Docker Build & /health Verification
    │ ──► 5. Trivy Container Image Scan
    │ ──► 6. Push Image to DockerHub (tag: ${BUILD_NUMBER} & latest)
    │
    ▼ (Trigger CD Job upon CI Success)
[Jenkins CD Job: devops-cd-pipeline]
    │ ──► 1. Update devops_tools/k8s/deployment.yaml image tag
    │ ──► 2. Commit & Push to GitHub with [skip ci]
    │
    ▼ (GitOps Watch & Auto-Reconcile)
[ArgoCD Controller]
    │
    ▼ (Deploy & Rolling Update)
[K3s Kubernetes Cluster] ──► Pods: devops-app
    │
    ▼ (Metrics Scraping & Observability)
[Prometheus (9090)] ──► [Grafana Dashboards (3000)]
    │
    ▼ (Downtime / Crash Alert Routing)
[Alertmanager (9093)] ──► [Gmail / SMTP Email Alerts]
```

---

## 🛠️ Complete Tech Stack

| Domain | Tool | Purpose | Directory / Configuration |
| :--- | :--- | :--- | :--- |
| **Infrastructure as Code** | **Terraform** | AWS VPC, Subnets, Internet Gateways, Security Groups, and EC2 nodes | `devops_tools/terraform/` |
| **Configuration Management** | **Ansible** | OS hardening, dynamic inventory, multi-node K3s setup, and monitoring deploy | `devops_tools/ansible/` |
| **Container Engine** | **Docker & Buildah** | Local service composition and daemonless container builds | `Dockerfile`, `docker-compose.yml` |
| **Continuous Integration** | **Jenkins** | Automated CI pipeline with JCasC init scripts (`init.groovy.d/`) | `devops_tools/jenkins/Jenkinsfile.ci` |
| **Code Quality & SAST** | **SonarQube** | Static code analysis, security hotspots, and quality gates | `sonar-project.properties` |
| **Dependency Scanning** | **OWASP Dependency-Check**| Scans application dependencies for known CVEs | Integrated in CI pipeline |
| **Vulnerability Scanning** | **Trivy** | Filesystem vulnerability/secret scan & container image scan | Integrated in CI pipeline |
| **Container Registry** | **DockerHub** | Production container registry storage | `docker.io/<username>/devops-app` |
| **Continuous Delivery** | **Jenkins CD Job** | Automated manifest version update and commit with `[skip ci]` | `devops_tools/jenkins/Jenkinsfile.cd` |
| **GitOps Engine** | **ArgoCD** | Declarative synchronization and self-healing deployment to K8s | `devops_tools/argocd/` |
| **Container Orchestration** | **K3s (Kubernetes)** | Highly available, lightweight Kubernetes cluster running app workloads | `devops_tools/k8s/` |
| **Metrics Collection** | **Prometheus** | Cluster, node, and microservice metric scraping | `devops_tools/k8s/monitoring/prometheus.yaml` |
| **Visualization** | **Grafana** | Real-time monitoring dashboards (auto-provisioned Prometheus datasource)| `devops_tools/k8s/monitoring/grafana.yaml` |
| **Alerting & Notifications**| **Alertmanager** | Pod crash and downtime email notifications via Gmail SMTP | `devops_tools/k8s/monitoring/alertmanager.yaml` |
| **Database** | **MongoDB Atlas** | Fully managed NoSQL cloud database injected via Kubernetes secret | `db.js`, `devops_tools/k8s/secret.yaml` |

---

## 📋 Prerequisites Checklist

Before running the deployment, ensure the following are installed and configured:

### 1. CLI Tools
* **Docker & Docker Compose v2+**: `sudo apt install -y docker.io docker-compose-v2`
  * Add your user to the docker group: `sudo usermod -aG docker $USER && newgrp docker`
* **Terraform v1.5+**: `sudo apt install -y terraform`
* **Ansible v2.14+**: `sudo apt install -y ansible`
* **Core Utilities**: `sudo apt install -y openssh-client jq curl`
* **kubectl** *(optional for local management)*: Kubernetes CLI

### 2. AWS Credentials
Export your AWS access credentials:
```bash
export AWS_ACCESS_KEY_ID="AKIAxxxxxxxxxxxxxxxx"
export AWS_SECRET_ACCESS_KEY="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
export AWS_DEFAULT_REGION="ap-south-1"
```

### 3. SSH Key Pair
Create an RSA key pair in AWS EC2 named `devops-key` (or your choice). Save the `.pem` file to `~/.ssh/` and restrict permissions:
```bash
chmod 400 ~/.ssh/devops-key.pem
```

### 4. Configuration Files (2 Files)

#### A. Configure Terraform (`devops_tools/terraform/terraform.tfvars`)
```bash
cp devops_tools/terraform/terraform.tfvars.example devops_tools/terraform/terraform.tfvars
```
Update:
```hcl
aws_region         = "ap-south-1"
project_name       = "devops-project"
environment        = "dev"
key_pair_name      = "devops-key"                  # Exact name of AWS Key Pair
allowed_ssh_cidr   = "0.0.0.0/0"                   # Or "YOUR_IP/32"
dockerhub_username = "your-dockerhub-username"
```

#### B. Configure Application & Database

> **Note:** There is no longer a `.env.example` for local Docker Compose (Jenkins/SonarQube containers were removed). The app reads `MONGO_URI` directly from a Kubernetes Secret injected at deploy time (see Step 3 of the Run Guide below). For **local testing only**, you can export the variable:

```bash
export PORT=4444
export NODE_ENV=production
export MONGO_URI="mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/devops_prod?retryWrites=true&w=majority"
node index.js
```

> The app starts and serves `/health` even without a valid `MONGO_URI` — it logs a warning and skips DB connection rather than crashing.

---

## 🚀 Step-by-Step Run Guide

### Step 1: Build & Push the Application Image

Before triggering the deployment, build and push your microservice image to DockerHub.

**Using Buildah (Daemonless & Rootless):**
```bash
# 1. Login to DockerHub
buildah login -u <your-dockerhub-username> docker.io

# 2. Build the image
make buildah-build

# 3. Push to DockerHub
make buildah-push
```

*Alternatively, using standard Docker:*
```bash
docker login
make build
make push
```

### Step 2: One-Command Deployment

Run the complete deployment workflow:
```bash
make deploy
```
This executes [orchestrate.sh](file:///home/ashish/Original/Drive%20(B)/DevOps/04_Docker/deployment/codes/orchestrate.sh) and automatically:
1. Provisions AWS VPC, Subnets, and EC2 instances via **Terraform**.
2. Dynamically generates the **Ansible** inventory and waits for SSH availability.
3. Hardens nodes and installs **K3s Kubernetes** cluster (Master & Worker).
4. Deploys the **Prometheus**, **Grafana**, and **Alertmanager** observability stack.
5. Installs **ArgoCD** (using Server-Side Apply) and applies GitOps project & application manifests.

### Step 3: Inject MongoDB Secret (Required to avoid CrashLoopBackOff)

> **Important:** The default `secret.yaml` ships with an empty `MONGO_URI`. You must inject your real Atlas URI directly on the cluster. This prevents placeholder values from crashing the pods.

```bash
# Run this on the K3s master node (SSH in first if remote)
kubectl create secret generic mongodb-secret \
  -n devops-app \
  --from-literal=MONGO_URI='mongodb+srv://user:pass@cluster0.mongodb.net/devops_db?retryWrites=true&w=majority' \
  --dry-run=client -o yaml | k3s kubectl apply -f -

# Restart the deployment to pick up the new secret
k3s kubectl rollout restart deployment/devops-app -n devops-app
k3s kubectl rollout status deployment/devops-app -n devops-app
```

> If you have no MongoDB yet, the app will still start — it skips the DB connection safely (no crash).

### Step 4: Accessing Dashboards & Portals

* **ArgoCD UI**:
  ```bash
  # On your LOCAL machine — creates an SSH tunnel to ArgoCD
  ssh -i ~/.ssh/devops-key.pem -L 8080:localhost:443 ubuntu@<MASTER_IP> \
    "k3s kubectl port-forward svc/argocd-server -n argocd 443:443"
  ```
  Open `https://localhost:8080` (Username: `admin`, Password shown at end of `make deploy`).

* **Application (devops-app)**:
  ```bash
  # Port-forward the app service (note: service name is devops-app-svc)
  ssh -i ~/.ssh/devops-key.pem -L 4444:localhost:4444 ubuntu@<MASTER_IP> \
    "k3s kubectl port-forward svc/devops-app-svc -n devops-app 4444:80"
  ```
  Open `http://localhost:4444/health`

* **Grafana & Prometheus**:
  ```bash
  make monitoring-port-forward
  ```
  * **Grafana**: `http://localhost:3000` (Login: `admin` / `admin123`)
  * **Prometheus**: `http://localhost:9090`

---

## ⚡ Unified CLI Commands (Makefile & Orchestrator)

All operations are automated through the root [Makefile](file:///home/ashish/Original/Drive%20(B)/DevOps/04_Docker/deployment/codes/Makefile) and [orchestrate.sh](file:///home/ashish/Original/Drive%20(B)/DevOps/04_Docker/deployment/codes/orchestrate.sh):

```bash
# ───────────────── 🚀 Full Deploy & Redeploy ─────────────────
make deploy                 # Full end-to-end deployment with automated rollback on error
make redeploy               # Fast redeploy: commits changes, pushes to Git, and triggers GitOps sync
make redeploy MSG="new fix" # Redeploy with custom git commit message

# ───────────────── 🐳 Build & Push Images ─────────────────────
make buildah-build          # Build application image with Buildah
make buildah-push           # Push application image with Buildah
make build                  # Build image with Docker
make push                   # Push image with Docker

# ───────────────── 🔍 Status & Validation ─────────────────────
make deploy-status          # Inspect live status of cloud nodes and workloads
make deploy-plan            # Run preflight validation and display Terraform execution plan
make k8s-status             # Inspect running pods, services, ingress, and HPA

# ───────────────── 📊 Observability & Port Forwarding ─────────
make monitoring-port-forward# Forwards Grafana (3000) and Prometheus (9090) to localhost

# ───────────────── 🔄 Smooth Teardown & Rollback ──────────────
make rollback               # Safely destroy all AWS resources and cluster workloads
```

---

## 🌐 Default Dashboard Access

> All URLs below require an active SSH port-forward from your local machine to the K3s cluster. Use the commands in Step 4 above.

| Portal | Local URL | SSH Tunnel Command | Default Credentials | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **devops-app** | `http://localhost:4444` | `ssh -i ~/.ssh/devops-key.pem -L 4444:localhost:4444 ubuntu@<MASTER_IP> "k3s kubectl port-forward svc/devops-app-svc -n devops-app 4444:80"` | None | Service name: `devops-app-svc` |
| **ArgoCD** | `https://localhost:8080` | `ssh -i ~/.ssh/devops-key.pem -L 8080:localhost:443 ubuntu@<MASTER_IP> "k3s kubectl port-forward svc/argocd-server -n argocd 443:443"` | `admin` / *(auto-generated at deploy)* | GitOps sync and self-healing |
| **Grafana** | `http://localhost:3000` | `make monitoring-port-forward` | `admin` / `admin123` | Pre-connected Prometheus datasource |
| **Prometheus** | `http://localhost:9090` | `make monitoring-port-forward` | None | Real-time metric scraping |
| **Alertmanager** | `http://localhost:9093` | `make monitoring-port-forward` | None | Gmail SMTP alert routing |

---

## 🔒 Security Best Practices Implemented

* **Shift-Left Security**: OWASP dependency analysis, SonarQube quality gates, and Trivy filesystem scanning run before any container is built.
* **Least Privilege**: Application pods run with dedicated non-root users, security contexts, read-only root filesystems, and strict CPU/Memory requests and limits.
* **Zero Hardcoded Secrets**: Secrets are sourced dynamically from environment variables, mounted into Kubernetes `Secret` objects, and excluded from version control via `.gitignore`.
* **Fault-Free Rollback**: An automated trap (`trap 'handle_error $LINENO' ERR INT`) reverses all provisioned resources in reverse order if any deployment step fails.

---

## 📄 License
ISC
