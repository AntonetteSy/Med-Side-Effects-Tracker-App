# Med Side Effects Tracker App

This application is a web-based medication and side effects tracking and management system for users who wish to track the effects of certain medication on their health. It allows users to register, login, search medications, as well as record, edit, and delete logs of medication intake and side effect experiences. 


## Purpose
This project was created as a learning exercise to explore containerized microservices on Google Cloud Platform. It allowed me to experiment with Docker, Kubernetes, and cloud deployment, while building a web-based application to track medications and side effects.  
I am sharing it for learning and demonstration purposes.  


## Architecture 
The system follows a containerized microservices architecture, with the following core components:

1. Frontend Service
- Built with React, providing the user interface for registration, login, and medication management.
- Communicates with backend services via REST APIs.
- Exposed externally via a LoadBalancer service for public access.

2. Auth Service
- Node.js/Express service that handles user registration and login.
- Uses MariaDB for storing user credentials and metadata
- Provides JWT-based authentication for other services.
- Exposed internally via a ClusterIP service.

3. Logs Service
- Node.js/Express service managing medication logging and internal events.
- Uses MongoDB for flexible document storage of logs and events.
- Exposed internally via a ClusterIP service.

4. Meds Info Service
- Node.js/Express service that interfaces with external APIs (e.g., OpenFDA) to retrieve medication information.
- Returns processed results to the frontend for display.
- Exposed internally via a ClusterIP service.  

5. Databases
- MySQL for structured user data, deployed on a VM within the same network for internal access.
- MongoDB for unstructured logs and medication events, currently deployed externally but accessible from the cluster.

## Deploying this Project on GCP

These instructions demonstrate how I deployed the project on Google Cloud Platform using Kubernetes. 

1. **Create a VM in your GCP project**, note the GCP project ID \<PROJECT-ID>, and ensure it has access to all APIs  
(When creating an instance, Security > Allow full access to all Cloud APIs).
2. **Install docker and kubectl**   
    ```
    sudo apt-get update  
    sudo apt-get install -y docker.io
    sudo apt-get install -y kubectl
    ```  
    (see https://cloud.google.com/kubernetes-engine/docs/how-to/cluster-access-for-kubectl#apt)  
    Optional: to use docker commands without sudo:    
    ```
    sudo usermod -aG docker $USER
    newgrp docker
    ```  
3. **Clone or copy this project.**  
4. **Build, tag, and push images:**
    - Create a Docker repository on GCP's Artifact Registry. Note the \<REPOSITORY-NAME> and \<LOCATION> (e.g. us-east1)  
    - In the VM, set configure permissions (https://cloud.google.com/artifact-registry/docs/access-control)  
      ```gcloud auth configure-docker <LOCATION>-docker.pkg.dev```  
    - Build and push four images for the four microservices:  
      From the project root:  
      ```
      cd auth-service 
      docker build -t <LOCATION>-docker.pkg.dev/<PROJECT-ID>/<REPOSITORY-NAME>/auth-service:latest  
      docker push <LOCATION>-docker.pkg.dev/<PROJECT-ID>/<REPOSITORY-NAME>/auth-service:latest
      ```  

      ```
      cd ../frontend 
      docker build -t <LOCATION>-docker.pkg.dev/<PROJECT-ID>/<REPOSITORY-NAME>/frontend:latest . 
      docker push <LOCATION>-docker.pkg.dev/<PROJECT-ID>/<REPOSITORY-NAME>/frontend:latest
      ```  

      ```
      cd ../logs-service```  
      docker build -t <LOCATION>-docker.pkg.dev/<PROJECT-ID>/<REPOSITORY-NAME>/logs-service:latest .
      docker push <LOCATION>-docker.pkg.dev/<PROJECT-ID>/<REPOSITORY-NAME>/logs-service:latest
      ```  
      
      ```
      cd ../meds-info-service  
      docker build -t <LOCATION>-docker.pkg.dev/<PROJECT-ID>/<REPOSITORY-NAME>/meds-info-service:latest .  
      docker push <LOCATION>-docker.pkg.dev/<PROJECT-ID>/<REPOSITORY-NAME>/meds-info-service:latest
      ```  

  5. **Update Kubernetes YAML files to point to these images**:  

        ```cd ../k8s/deployments```  
      
      ```vim auth-service.yaml```   
      - replace image: with ```<LOCATION>-docker.pkg.dev/<PROJECT-ID>/<REPOSITORY-NAME>/auth-service:latest```  
      
      ```vim frontend.yaml```    
      - replace image: with ```<LOCATION>-docker.pkg.dev/<PROJECT-ID>/<REPOSITORY-NAME>/frontend:latest```  
      
      ```vim logs-service.yaml```  
      - replace image: with ```<LOCATION>-docker.pkg.dev/<PROJECT-ID>/<REPOSITORY-NAME>/logs-service:latest```  
      
      ```vim meds-info-service.yaml```  
      - replace image: with ```<LOCATION>-docker.pkg.dev/<PROJECT-ID>/<REPOSITORY-NAME>/meds-info-service:latest```  

  6. **Setup the DB for persistent storage (outside of the cluster):**  
  - A ready-made db setup using docker compose (MariaDB for auth-service and MongoDB for logs-service) is provided.  
   **Note** This setup is for local development/demonstration purposes only. Please review `docker-compose.yml` and follow the comments (e.g. setting passwords).  
  From project root: ```cd external-db```  
    - Create .env file: ```cp .env.example .env```  
    Replace variables with your own usernames and passwords. 
    - Install docker-compose  
      ```
      sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose  
      sudo chmod +x /usr/local/bin/docker-compose  
      docker-compose --version
      ```
    - Run ```docker-compose up -d```
    - Check that MariaDB has initialised the auth_db and users table. If not, run the sql in external-db/mariadb/init.sql in the DB container or using phpmyadmin \<EXTERNAL_IP>:8082
    - Initialise the Mongo DB using the MongoDB shell:  
      ```
      docker exec -it <MONGO_CONTAINER_NAME> mongosh -u \<MONGO_INITDB_ROOT_USERNAME> -p \<MONGO_INITDB_ROOT_PASSWORD> --authenticationDatabase admin  
      use logs_db  
      db.medications.insertOne({ init: true })
      ```  

7. **Configure Database and JWT Secrets**
    - ```cd ../k8s/secrets && vim auth-db-secret.yaml```  
      Replace \<INTERNAL_DB_IP> with your VM's internal IP.  
      Replace the placeholder values with your own.
    - ```vim logs-db-secret.yaml```  
      Replace \<INTERNAL_DB_IP> with your VM's internal IP.  
      Replace the placeholder values with your own.
8. **Deploy using Kubernetes Engine**:  
    - Create a new Kubernetes cluster.  
    - Make sure it is ready:   
    ```gcloud container clusters get-credentials <CLUSTER_NAME> --zone <ZONE>```  
    ```kubectl get nodes``` (status of nodes should be READY)
    - Apply ConfigMaps and Secrets.  
      ```
      (In project root) 
      kubectl apply -f k8s/configmaps/app-config.yaml  
      kubectl apply -f k8s/secrets/auth-db-secret.yaml  
      kubectl apply -f k8s/secrets/logs-db-secret.yaml
      ```  
    - Deploy microservices  
      ```
      kubectl apply -f k8s/deployments/auth-service.yaml  
      kubectl apply -f k8s/deployments/logs-service.yaml  
      kubectl apply -f k8s/deployments/meds-info-service.yaml  
      kubectl apply -f k8s/deployments/frontend.yaml
      ```  
    - Verify pods are running:  
      ```kubectl get pods```
    - Deploy ingress  and check status:
      ```kubectl apply -f k8s/ingress/app-ingress.yaml```  
      ```kubectl get ingress```  
      Note the address as \<INGRESS-IP>
  9. **Test the app:** http://\<INGRESS-IP>/


## Dependency Management  
Each microservice contains its own `package.json` defining the Node.js dependencies used at the time of development.  

If you plan to run or extend this project, it is recommended to:  
- Review and update dependencies to their latest compatible versions  
- Check release notes for breaking changes, especially for major version upgrades  
- Test each service independently after updating dependencies  


## Maintenance Status
This project is provided as a sample implementation and is not actively maintained.  
Feedback, suggestions, and discussion are welcome. Issues and pull requests may be reviewed on a best-effort basis.


## Attribution
This project made use of AI-assisted code generation as part of the development workflow.   
