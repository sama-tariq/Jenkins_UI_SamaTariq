pipeline {
    agent any
    environment {
        DOCKER_IMAGE   = 'samatariq/undertone-finder'
        DOCKER_TAG     = "${BUILD_NUMBER}"
        DOCKER_LATEST  = 'latest'
        DOCKER_CREDS   = 'dockerhub-credentials'
        CONTAINER_NAME = 'undertone-finder-container'
        HOST_PORT      = '8090'
        CONTAINER_PORT = '80'
    }
    stages {
        stage('Checkout') {
            steps {
                echo '📥 Pulling code from GitHub...'
                git branch: 'main',
                    url: 'https://github.com/sama-tariq/Jenkins_UI_SamaTariq.git'
            }
        }
        stage('Build Docker Image') {
            steps {
                echo '🐳 Building Docker Image...'
                sh """
                    docker build \
                        -t ${DOCKER_IMAGE}:${BUILD_NUMBER} \
                        -t ${DOCKER_IMAGE}:latest \
                        .
                """
            }
        }
        stage('Push to Docker Hub') {
            steps {
                echo '📤 Pushing Image to Docker Hub...'
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-credentials',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    sh """
                        echo \$DOCKER_PASS | docker login -u \$DOCKER_USER --password-stdin
                        docker push ${DOCKER_IMAGE}:${BUILD_NUMBER}
                        docker push ${DOCKER_IMAGE}:latest
                        docker logout
                    """
                }
            }
        }
        stage('Deploy') {
            steps {
                echo '🚀 Running Container...'
                sh """
                    docker stop ${CONTAINER_NAME} || true
                    docker rm   ${CONTAINER_NAME} || true
                    docker run -d \
                        --name ${CONTAINER_NAME} \
                        --restart unless-stopped \
                        -p ${HOST_PORT}:${CONTAINER_PORT} \
                        ${DOCKER_IMAGE}:${BUILD_NUMBER}
                """
            }
        }
        stage('Show URL') {
            steps {
                echo """
===============================
✅ Deployment Successful!
👉 Open: http://localhost:${HOST_PORT}
===============================
"""
            }
        }
    }
    post {
        success {
            echo '✅ Build succeeded!'
        }
        failure {
            echo '❌ Build failed — check the logs'
        }
    }
}
