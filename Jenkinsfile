pipeline {
    agent any

    stages {

        stage('Checkout') {
            steps {
                git 'https://github.com/Divyad854/student-node.git'
            }
        }

        stage('Build Docker Images') {
            steps {
                sh 'docker compose build'
            }
        }

        stage('Run Containers') {
            steps {
                sh 'docker compose up -d'
            }
        }
    }
}