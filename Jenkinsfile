pipeline {
    agent any
    options {
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }
    environment {
        AMBIENTE = 'produccion'
        DEPLOY_USER = 'ubuntu'
        APP_HOSTS = '172.31.23.166 172.31.16.103'
        NODE_OPTIONS = '--max-old-space-size=384'
    }
    stages {
        stage('Obtener codigo') {
            steps {
                checkout scm
                script {
                    env.GIT_COMMIT_FULL = sh(script: 'git rev-parse HEAD', returnStdout: true).trim()
                }
            }
        }
        stage('Instalar dependencias') {
            steps {
                sh 'npm install'
            }
        }
        stage('Pruebas') {
            steps {
                sh 'npm test | tee test-report-front.txt'
            }
            post {
                always {
                    archiveArtifacts artifacts: 'test-report-front.txt', allowEmptyArchive: true
                }
            }
        }
        stage('Analisis de codigo y dependencias') {
            steps {
                sh '''
                    npm run lint
                    npm audit --audit-level=high | tee audit-report-front.txt
                '''
            }
            post {
                always {
                    archiveArtifacts artifacts: 'audit-report-front.txt', allowEmptyArchive: true
                }
            }
        }
        stage('Compilar') {
            steps {
                sh 'npm run build'
            }
        }
        stage('Desplegar') {
            steps {
                sh '''
                    chmod +x deploy/deploy.sh
                    ./deploy/deploy.sh "$AMBIENTE" "$GIT_COMMIT_FULL"
                '''
            }
        }
    }
}
