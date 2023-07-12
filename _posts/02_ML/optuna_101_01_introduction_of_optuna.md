---
layout: post
title:  "[하이퍼파라미터 튜닝] 01.Optuna를 활용한 하이퍼파라미터 튜닝"
author: int29
categories: [ML]
tags: [ML, Optuna]
image: "https://images.unsplash.com/photo-1591017403286-fd8493524e1e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDF8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
description: "ML 테스크는 모델을 생성하는데 그치지 않고 더 정확성 높은 모델을 위해 하이퍼파라미터 튜닝과정을 거친다. 이번 시리즈는 Optuna를 통해 하이퍼파라미터를 튜닝하는 법에 대해서 다룬다."
featured: true
hidden: false
sitemap:    
  changefreq: daily
  priority : 1.0
---
## 

## Chapter 01. Optuna 살펴보기

### (1) 최적화(Optimization)란?

최적화(Optimization)란 함수 $f(x)$ 에서 x를 변경하여 함수 $f(x)$를 최소화 또는 최대화하는 작업을 말한다. 이 때 최적화하는 대상 함수 $f(x)$를 목적함수(objective function)라고 부르며, 목적 함수 $f(x)$를 최소화 하거나 최대화 하는 $x$ 값을 기호 $*$를 붙여 아래와 같이 나타낸다. 최적화의 목적은 목적함수 $f(x)$의 값을 가장 높거나 낮게 만드는 $x^{∗}$를 찾는 것이고 아래와 같이 표기한다.

$$x^{∗} = arg\ min\ f(x)$$
$$x^{∗} = arg\ max\ f(x)$$



### (2) 하이퍼파라미터(Hyper parameter)란?
머신러닝과 딥러닝에서 학습이란 데이터를 가장 잘 설명할 수 있는 모델의 파라미터($\theta$)를 찾는 과정이다. 파라미터는 모델의 학습 알고리즘이 자동으로 찾지만, 반복횟수(iteration), 학습률(learning rate) 등 사용자가 지정해줘야하는 입력값이 존재한다. 이렇게 사용자가 모델에 직접 입력해줘야 값을 하이퍼파라미터(hyper parameter)라고 한다. 

### (3) 하이퍼파라미터 최적화(Hyper parameter optimization)란?

하이퍼파라미터 최적화 혹은 하이퍼파라미터 튜닝(Hyper parameter tunning)이란 모델의 성능을 가장 높게 만드는 하이퍼파라미터를 찾는 것을 말한다. 동일한 데이터에 동일 모델을 사용하더라도 어떤 하이퍼파라미터를 사용하는지에 따라서 성능차이가 발생하기 때문에 하이퍼파라미터 최적화 작업은 필수로 진행해야 한다.[1]

### (4) Optuna 란?

Optuna는 베이지안(bayesian optimization)기반[2] 파이썬 하이퍼파라미터 최적화를 자동으로 진행할 진행할 수 있도록 도와주는 프레임워크이다. (물론 Grid Search, Random Search, TPE(Tree-Structured Parzen Estimators)등 널리 머신러닝에서 사용하는 하이퍼파라미터 최적화 알고리즘도 사용가능하다.)[3]

### (5) Optuna의 장점
물론 Sklearn 라이브러리의 옵티마이저가 존재하지만 Optuna를 사용할 경우 더 편리하게 하이퍼파라미터를 튜닝할 수 있고 직관적인 코드를 짤 수 있다. 또한 xgboost, catboost, ligbm와 같은 신규트리 알고리즘부터 pytorch, tensorflow+keras 등과 같이 딥러닝 라이브러리와 손쉽게 통합하여 사용이 가능하다. 때문에 Kaggle을 비롯한 여러 머신러닝 대회에서 Optuna의 사용이 증가하고 있다. 꼭 반드시 써야만 하이퍼파라미터를 튜팅할 수 있다라는 관점보다는 작업효율을 증가시킬 수 있기 때문에 학습 및 활용을 추천한다.[3]

<div align="center">
    <img src="img/01_03.png" width="40%"><br>
    [그림01-02]
    출처(Youtube):  Optuna: A Define by Run Hyperparameter Optimization Framework | SciPy 2019 |
</div>

### (6) Optuna의 Study, Trial, Objective

Optuna는 Objective, hyperparameter space, Sampler, Trial, Study 4가지 요소를 이해하면 손쉽게 활용할 수 있다.

#### (6-1) Objective

Objective는 최적화하려는 대상을 의미한다. 최적화에서 최적화하려는 목적함수를 objective라고 부르는데 마찬가지 개념이기 때문에 동일하게 사용한것으로 보인다. 

#### (6-2) hyperparameter space

일반적으로 Sklearn을 통해서 하이퍼파라미터를 진행할 경우 learning_rate = [0.1, 0.01, 0.001...] 과 같이 특정 리스트에 하이퍼파라미터 입력값을 정의하고 튜닝과정에서 리스트에서 1개의 요소를 순차적으로 추출하는 방식을 사용한다. 

하지만 Optuna의 경우 hyperparameter space라고 하이퍼파라미터의 타입과 범위를 먼저 정의하고 Sampler를 통해 추출하는 방법을 사용한다.
    
```python
trial.suggest_int("x", 0, 9)
```

추후에 나오겠지만 위 코드를 보면 x 라는 하이퍼파라미터의 hyperparameter space를 INT, 0-9로 정해준것을 알 수 있다. Optuna는 추후 하이퍼파라미터 튜닝시 Sampler를 통해 0-9 사이에 int값을 추출해 x에 입력하게 된다. Objective 함수를 정의할 때 Optuna는 hyperparameter space 또한 같이 지정해야 한다.

#### (6-3) Sampler

Sampler는 최적화 시 사전 정의한 hyperparameter space에서 샘플을 추출하는 기능을 한다. Grid Search를 위한 GridSampler, Random Search를 위한 RandomSampler, TPESampler 등이 있다. 어떤 Sampler를 사용하느냐에 따라 최적화 알고리즘이 달라지게 된다.

#### Trial
Trial는 Sampler를 통해 추출된 하이퍼파라미터를 Objective에 입력한 1회의 실행 단위를 말한다.
 
#### Study
Study는 하나의 최적화 테스크 단위를 의미한다.

### (7) Optuna의 최적화 프로세스

Optuna는 
1. hyperparameter space를 포함하고 있는 objective 함수를 정의
2. create_study()를 통해 sampler와 study를 정의한다.
3. optimize() 매서드를 통해 최적화 진행

하는 총 3단계의 최적화 프로세스를 통해 하이퍼파라미터 최적화를 진행한다.[4]

### (8) Optuna 하이퍼파라미터 최적화 예제
 $f(x)=(x-2)^2$ 라는 함수에 대해 $x={0,1,2,3,4,5,6,7,9}$ 인 입력값 범위중 $f(x)$의 값을 가장 적게 만드는 $x^*$를 Optuna로 찾아보자

>해당 예제는 Optuna 공식 홈페이지에 존재하는 예제를 약간의 수정한 것으로 아래 링크에서 원본예제를 확인가능하다.[5]
> https://optuna.readthedocs.io/en/stable/tutorial/10_key_features/001_first.html

아래 [그림01-03] $f(x)=(x-2)^2$ 라는 함수에 대해 $x={0,1,2,3,4,5,6,7,9}$ 인 입력값 범위중 $f(x)$의 값을 가장 적게 만드는 $x^*$ 를 optuna로 찾는 과정을 그림으로 표현한 것이다. 

이 경우 objective는 $f(x)=(x-2)^2$ 이고, hyperparameter space는 int 타입 0-9로 정의할 수 있다. (sampler는 이번예제에서 base sampler를 사용한다.)

<div align="center">
    <img src="img/01_02.png" width="40%"><br>
    [그림01-02]
</div>

실제 코드로 구현전 Optuna가 어떻게 작동할지 미리 생각해보자. 

Optuna는 hyperparameter space인 0-9까지 정수(int)중 sampler로 1개의 하이퍼파라미터를 추출해 objective인 $f(x)=(x-2)^2$에 입력할것이다.  이렇게 총 10회의 trial을 진행한다고 할 때 각 trial은 아래와 같을 것이다.

* 첫 번째 실험(trial=1회)의 경우 주머니에서 x값을 한개 뽑았더니 $x=0$이 나왔고 이를 대입한 결과  $f(0)=(0-2)^2 =4$
* 두 번째 실험(trial=2회)의 경우 주머니에서 x값을 한개 뽑았더니 $x=2$가 나왔고 이를 대입한 결과  $f(0)=(2-2)^2 =0$
* ...... 
* 열 번째 실험(trial=2회)의 경우 주머니에서 x값을 한개 뽑았더니 $x=9$가 나왔고 이를 대입한 결과  $f(9)=(9-2)^2 =49$

### (8-1) step01 : hyperparameter space를 포함하고 있는 objective 함수를 정의


```python
# optuna import
import optuna

def objective(trial):                              #(1)
    x = trial.suggest_int("x", 0, 9)               #(2)
    return (x - 2) ** 2                            #(3)
```

 #(1) : ```def objective(trial)``` 기본적으로 objective 함수는 optuna 라이브러리 객체인 trial 객체를 입력으로 받고 trial객체를 통해 sampler를 작동시켜 실험(trial)결과를 반환한다. 따라서 ```trial``` 객체를 objective 함수의 입력값으로 입력해야한다.

 #(2) : ```x = trial.suggest_int("x", 0, 9)```는 각 trial에서 추출하는 hyperparameter space에 대한 정의이다. objective에서 hyperparameter space를 정의하기 때문에 포함해야한다.

 #(3) : ```return (x - 2) ** 2```는 x 가 입력될경우 $(x-2)^2$를 반환하는 코드이다.

### (8-2) step02 : create_study( )를 통해 sampler와 study를 정의한다


```python
study = optuna.create_study(sampler=None) # sampler가 none일 경우 base sampler를 사용
```

    [I 2023-07-12 17:12:54,380] A new study created in memory with name: no-name-52bcb330-caba-4493-99ff-c579eb72fb24


### (8-3) : step03 : optimize( ) 매서드를 통해 최적화 진행한다


```python
study.optimize(objective, n_trials=10)
```

    [I 2023-07-12 17:13:14,344] Trial 0 finished with value: 25.0 and parameters: {'x': 7}. Best is trial 0 with value: 25.0.
    [I 2023-07-12 17:13:14,346] Trial 1 finished with value: 25.0 and parameters: {'x': 7}. Best is trial 0 with value: 25.0.
    [I 2023-07-12 17:13:14,347] Trial 2 finished with value: 0.0 and parameters: {'x': 2}. Best is trial 2 with value: 0.0.
    [I 2023-07-12 17:13:14,348] Trial 3 finished with value: 1.0 and parameters: {'x': 1}. Best is trial 2 with value: 0.0.
    [I 2023-07-12 17:13:14,348] Trial 4 finished with value: 4.0 and parameters: {'x': 4}. Best is trial 2 with value: 0.0.
    [I 2023-07-12 17:13:14,349] Trial 5 finished with value: 36.0 and parameters: {'x': 8}. Best is trial 2 with value: 0.0.
    [I 2023-07-12 17:13:14,350] Trial 6 finished with value: 16.0 and parameters: {'x': 6}. Best is trial 2 with value: 0.0.
    [I 2023-07-12 17:13:14,350] Trial 7 finished with value: 1.0 and parameters: {'x': 1}. Best is trial 2 with value: 0.0.
    [I 2023-07-12 17:13:14,351] Trial 8 finished with value: 25.0 and parameters: {'x': 7}. Best is trial 2 with value: 0.0.
    [I 2023-07-12 17:13:14,352] Trial 9 finished with value: 0.0 and parameters: {'x': 2}. Best is trial 2 with value: 0.0.


### (8-4) : 결과 확인

```optimize()```를 통해 최적화를 진행할 경우 미리 생성한 optuna.study 객체에 최적화 결과가 업데이트 된다. 따라서 최종 결과는

```study.best_params``` 매서드를 통해서 확인할 수 있다.


```python
best_params = study.best_params
found_x = best_params["x"]
print("x*: {}, f(x): {}".format(found_x, (found_x - 2) ** 2))
```

    x*: 2, f(x): 0


x=2 일때 f(x)는 0으로 최소값을 갖는다. 단, 주의할 점은 10번 trial내에서 최소값을 의미하는 것이지 꼭 global minimum이라는 것을 의미하지 않는다.

 

### Reference

[1] The Kaggle Book(2022),Konrad Banachewicz,Luca Massaron,Anthony Goldbloom,Packt의 chapter8 Hyperparameter Optimization
> "tuning the hyperparameters according to your evaluation metric can still help in obtaining a well-performing model

[2] Optuna: A Define by Run Hyperparameter Optimization Framework | SciPy 2019 |
(https://www.youtube.com/watch?v=J_aymk4YXhg)

[3] Hyperparameter Tuning with Python(2022),Louis Owen, Packt,Chapter9 Hyperparameter Tuning via Optuna
> "Optuna is a Python package that provides various implementations of hyperparameter tuning methods, including but not limited to Grid Search, Random Search, and Tree-Structured Parzen Estimators (TPE). This package also enables us to create our own hyperparameter tuning method class and integrate it with other popular hyperparameter tuning packages, such as scikit-optimize."

[3] Optuna official docs(https://optuna.readthedocs.io/en/stable/index.html)
>"Optuna is an automatic hyperparameter optimization software framework, particularly designed for machine learning. It features an imperative, define-by-run style user API. Thanks to our define-by-run API, the code written with Optuna enjoys high modularity, and the user of Optuna can dynamically construct the search spaces for the hyperparameters."

[4] Hyperparameter Tuning with Python(2022),Louis Owen, Packt,Chapter9 Hyperparameter Tuning via Optuna
>"1.Define the objective function along with the hyperparameter space.
2.Initiate a study object via the create_study() function.
3.Perform hyperparameter tuning by calling the optimize() method on the study object.
4.Train the model on full training data using the best set of hyperparameters found.
5.Test the final trained model on the test data."

[5] Optuna official docs example
(https://optuna.readthedocs.io/en/stable/tutorial/10_key_features/001_first.html)



### Image
[그림01-02] : Optuna: A Define by Run Hyperparameter Optimization Framework | SciPy 2019 |


