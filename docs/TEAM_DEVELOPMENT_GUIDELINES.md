# Energy Guard --- Team Development Guidelines

**Repository:** `industrial-energy-anomaly-detection`\
**Purpose:** Establish one shared development standard for all team
members.\
**Team size:** 3\
**Python version:** 3.14 (current project environment)

------------------------------------------------------------------------

## 1. Core team rules

All contributors must:

1.  Use the same repository and folder structure.
2.  Follow the shared naming conventions and function interfaces in this
    document.
3.  Use the same Python version and install dependencies from
    `requirements.txt`.
4.  Create their own local `.venv`; never commit it.
5.  Work on task-specific branches and submit pull requests.
6.  Coordinate before editing the same notebook or module.
7.  Discuss changes to shared function names, arguments, return values,
    or data conventions before implementing them.
8.  Keep datasets and large generated artifacts out of ordinary Git
    commits.

The folder structure and function interfaces are team conventions.
Implementations may evolve, but shared changes must be agreed upon.

## 2. Standard repository structure

Every team member should use this structure:

``` text
industrial-energy-anomaly-detection/
│
├── README.md
├── requirements.txt
├── .gitignore
├── .env.example
│
├── data/
│   ├── raw/
│   └── processed/
│
├── notebooks/
│   ├── 01_data_understanding.ipynb
│   ├── 02_data_quality_analysis.ipynb
│   ├── 03_exploratory_data_analysis.ipynb
│   ├── 04_feature_engineering.ipynb
│   ├── 05_baseline_forecasting.ipynb
│   ├── 06_model_training.ipynb
│   └── 07_anomaly_detection.ipynb
│
├── src/
│   └── energy_guard/
│       ├── __init__.py
│       ├── data_loader.py
│       ├── preprocessing.py
│       ├── data_quality.py
│       ├── feature_engineering.py
│       ├── forecasting.py
│       ├── anomaly_detection.py
│       └── evaluation.py
│
├── models/
│   └── .gitkeep
│
├── dashboard/
│   ├── backend/
│   └── frontend/
│
├── reports/
│   ├── figures/
│   ├── metrics/
│   └── experiment_results/
│
├── docs/
│   ├── Energy_Guard_Dataset_Analysis_Report.pdf
│   ├── project_architecture.md
│   ├── dataset_documentation.md
│   └── TEAM_DEVELOPMENT_GUIDELINES.md
│
└── tests/
    ├── __init__.py
    ├── test_data_loader.py
    ├── test_preprocessing.py
    └── test_feature_engineering.py
```

Create files only when the corresponding work begins. Empty folders can
be tracked with `.gitkeep` files if needed.

### Folder responsibilities

  -----------------------------------------------------------------------
  Folder                              Responsibility
  ----------------------------------- -----------------------------------
  `data/raw/`                         Original datasets; keep
                                      local/shared-storage copies out of
                                      Git.

  `data/processed/`                   Cleaned or transformed datasets; do
                                      not commit large generated data.

  `notebooks/`                        Exploration, experiments, visual
                                      analysis and documented decisions.

  `src/energy_guard/`                 Reusable Python functions and ML
                                      logic.

  `models/`                           Locally saved trained model
                                      artifacts and metadata.

  `dashboard/backend/`                Backend application, planned Django
                                      implementation.

  `dashboard/frontend/`               User-facing frontend
                                      implementation.

  `reports/figures/`                  Generated charts and
                                      visualizations.

  `reports/metrics/`                  Model metrics and evaluation
                                      outputs.

  `reports/experiment_results/`       Experiment summaries and
                                      comparisons.

  `docs/`                             Project documentation, methodology
                                      and team guidelines.

  `tests/`                            Automated tests for reusable code.
  -----------------------------------------------------------------------

### Notebook versus `src/`

-   Use notebooks to explore data, test ideas, explain findings and
    compare experiments.
-   Temporary experimental functions may remain in notebooks.
-   Move stable functions into `src/energy_guard/` when they need to be
    reused by multiple notebooks, scripts or the dashboard.
-   Notebooks should import shared functions rather than maintain
    separate copied versions.
-   Before committing a completed notebook, restart the kernel and run
    all cells in order.

## 3. Naming conventions

  Element        Convention              Example
  -------------- ----------------------- ---------------------------------
  Python files   `snake_case`            `data_loader.py`
  Functions      `snake_case`            `load_parquet_data()`
  Variables      `snake_case`            `energy_data`
  Classes        `PascalCase`            `EnergyForecaster`
  Constants      `UPPER_CASE`            `RANDOM_STATE`
  Notebooks      Numbered `snake_case`   `01_data_understanding.ipynb`
  Branches       `feature/task-name`     `feature/data-quality-analysis`
  Test files     `test_` prefix          `test_data_loader.py`

Additional style rules:

-   Use four spaces for indentation.
-   Use descriptive names; avoid unclear abbreviations.
-   Keep functions focused on one responsibility.
-   Add docstrings to shared functions.
-   Add type hints where practical.
-   Avoid hard-coded absolute paths. Prefer paths configured relative to
    the project or passed as function arguments.
-   Do not silently change the meaning of an existing shared function.

## 4. Shared data conventions

Use these names and meanings consistently across notebooks, source code
and dashboard integration.

  Concept                                Agreed convention
  -------------------------------------- -------------------------
  Asset identifier in dataset            `AssetId`
  Equipment category in asset metadata   `asset_type`
  UTC timestamp                          `window_start_utc`
  Forecast target                        `Energy_kWh_15m`
  Initial phase selection                `ALL`
  Forecast interval                      15 minutes
  Reliability flag                       `IsReliableWindow`
  Asset grouping                         `AssetId`
  Time-series ordering                   Chronological ascending
  Time zone for ordering                 UTC

Important dataset notes:

-   `ALL` is the provisional choice for total asset-level readings,
    based on the phase checks performed so far. Retain L1/L2/L3 data for
    later phase-level analysis.
-   Do not add `ALL` to L1/L2/L3; that would double-count the same
    energy.
-   `Energy_kWh_15m` is energy during the interval. Do not confuse it
    with `Demand_kW`, which is power.
-   Do not use same-interval `Demand_kW` or `AvgPower_kW_15m` as
    predictors for `Energy_kWh_15m` without a carefully justified
    design; they can leak information about the target.
-   Create lag and rolling features using past observations only. Group
    by asset and sort by timestamp before calculating them.
-   Missing readings are not automatically zero consumption. Do not fill
    missing energy values with zero without a justified domain rule.
-   Reliability flags and coverage columns should be used for quality
    analysis and filtering decisions. Document the filtering rule used
    in each experiment.
-   Dataset relationship metadata describes monitoring/supply context
    and should not automatically be interpreted as a definitive
    electrical topology.
-   Do not sum asset meters to estimate site consumption unless meter
    boundaries and overlap have been verified.

## 5. Standard modules and function interfaces

The function names below are the team's canonical names. Preserve names
and agreed arguments when implementing them. If a change is necessary,
discuss it with the team and update this document and all callers in the
same pull request.

These are interface definitions, not completed implementations. A
function should not be added merely to satisfy the list if its behavior
is not yet needed.

### 5.1 `src/energy_guard/data_loader.py`

  -----------------------------------------------------------------------
  Function                            Responsibility
  ----------------------------------- -----------------------------------
  `load_parquet_data()`               Load Parquet data.

  `load_csv_data()`                   Load CSV data.

  `load_asset_metadata()`             Load asset metadata such as
                                      AssetList.

  `load_edge_metadata()`              Load relationship metadata such as
                                      EdgeList.

  `get_available_assets()`            Return available asset IDs.

  `get_asset_data()`                  Load data for a specified asset and
                                      phase.
  -----------------------------------------------------------------------

Suggested signatures:

``` python
def load_parquet_data(file_path, columns=None):
    pass

def load_csv_data(file_path):
    pass

def load_asset_metadata(file_path):
    pass

def load_edge_metadata(file_path):
    pass

def get_available_assets(data_path):
    pass

def get_asset_data(data_path, asset_id, phase="ALL"):
    pass
```

### 5.2 `src/energy_guard/preprocessing.py`

  -----------------------------------------------------------------------
  Function                            Responsibility
  ----------------------------------- -----------------------------------
  `filter_reliable_windows()`         Filter records according to an
                                      explicit reliability rule.

  `handle_missing_values()`           Handle missing values using a
                                      documented strategy.

  `remove_duplicate_records()`        Identify and handle duplicate
                                      records using agreed keys.

  `sort_time_series()`                Sort records chronologically.

  `validate_energy_data()`            Check basic data validity and
                                      expected columns.
  -----------------------------------------------------------------------

Suggested signatures:

``` python
def filter_reliable_windows(df):
    pass

def handle_missing_values(df, strategy="none"):
    pass

def remove_duplicate_records(df):
    pass

def sort_time_series(df):
    pass

def validate_energy_data(df):
    pass
```

Do not remove repeated timestamps indiscriminately: phase-level data can
legitimately contain multiple rows for the same timestamp. Define
duplicate keys with the asset and phase in mind.

### 5.3 `src/energy_guard/data_quality.py`

  --------------------------------------------------------------------------
  Function                               Responsibility
  -------------------------------------- -----------------------------------
  `calculate_reliability_percentage()`   Calculate the percentage of windows
                                         marked reliable.

  `calculate_data_coverage()`            Summarize observed data coverage.

  `calculate_missing_intervals()`        Identify missing 15-minute
                                         intervals.

  `generate_quality_summary()`           Produce an asset-wise quality
                                         summary.

  `identify_quality_issues()`            Identify assets or records needing
                                         investigation.
  --------------------------------------------------------------------------

Suggested signatures:

``` python
def calculate_reliability_percentage(df):
    pass

def calculate_data_coverage(df):
    pass

def calculate_missing_intervals(df):
    pass

def generate_quality_summary(data_path):
    pass

def identify_quality_issues(quality_df):
    pass
```

Document whether missing-interval calculations cover gaps only between
the first and last observed timestamps or also account for expected
coverage boundaries.

### 5.4 `src/energy_guard/feature_engineering.py`

  -----------------------------------------------------------------------
  Function                            Responsibility
  ----------------------------------- -----------------------------------
  `create_time_features()`            Create calendar and time features.

  `create_lag_features()`             Create past-value lag features.

  `create_rolling_features()`         Create rolling statistics from past
                                      values.

  `create_forecasting_features()`     Apply the agreed forecasting
                                      feature pipeline.

  `prepare_model_data()`              Prepare model inputs and target.
  -----------------------------------------------------------------------

Suggested signatures:

``` python
def create_time_features(df):
    pass

def create_lag_features(df, target_col, lags):
    pass

def create_rolling_features(df, target_col, windows):
    pass

def create_forecasting_features(df):
    pass

def prepare_model_data(df, target_col):
    pass
```

Lag and rolling operations must be grouped by asset, sorted by
timestamp, and constructed without using future observations. Clearly
document whether rolling windows include or exclude the current
interval.

### 5.5 `src/energy_guard/forecasting.py`

  -----------------------------------------------------------------------
  Function                            Responsibility
  ----------------------------------- -----------------------------------
  `train_baseline_model()`            Train or establish a baseline
                                      forecasting method.

  `train_forecasting_model()`         Train the selected ML model.

  `predict_energy_consumption()`      Generate energy forecasts.

  `save_forecasting_model()`          Save a trained model.

  `load_forecasting_model()`          Load a saved model.
  -----------------------------------------------------------------------

Suggested signatures:

``` python
def train_baseline_model(X_train, y_train):
    pass

def train_forecasting_model(
    X_train,
    y_train,
    model_type="random_forest"
):
    pass

def predict_energy_consumption(model, X_test):
    pass

def save_forecasting_model(model, file_path):
    pass

def load_forecasting_model(file_path):
    pass
```

Use chronological train/validation/test splits for time-series
forecasting. Compare ML models against simple baselines, such as the
previous interval or the same interval on a previous day, where
appropriate.

### 5.6 `src/energy_guard/anomaly_detection.py`

  ------------------------------------------------------------------------
  Function                             Responsibility
  ------------------------------------ -----------------------------------
  `calculate_prediction_residuals()`   Calculate actual minus predicted
                                       consumption.

  `calculate_anomaly_threshold()`      Establish a documented threshold.

  `detect_energy_anomalies()`          Flag unusual deviations.

  `classify_anomaly_severity()`        Assign documented severity
                                       categories.

  `generate_anomaly_summary()`         Summarize detected anomalies.
  ------------------------------------------------------------------------

Suggested signatures:

``` python
def calculate_prediction_residuals(actual, predicted):
    pass

def calculate_anomaly_threshold(
    residuals,
    method="standard_deviation"
):
    pass

def detect_energy_anomalies(actual, predicted, threshold):
    pass

def classify_anomaly_severity(residuals, threshold):
    pass

def generate_anomaly_summary(anomaly_df):
    pass
```

An anomaly indicates unusual behavior relative to the chosen baseline or
threshold. It is not, by itself, proof of equipment failure. Consider
production changes, operating schedules, environmental conditions and
metering issues when interpreting alerts.

### 5.7 `src/energy_guard/evaluation.py`

  -----------------------------------------------------------------------
  Function                            Responsibility
  ----------------------------------- -----------------------------------
  `calculate_mae()`                   Calculate Mean Absolute Error.

  `calculate_rmse()`                  Calculate Root Mean Squared Error.

  `calculate_r2_score()`              Calculate R².

  `evaluate_forecasting_model()`      Return a consistent set of
                                      evaluation metrics.

  `compare_forecasting_models()`      Compare model results.
  -----------------------------------------------------------------------

Suggested signatures:

``` python
def calculate_mae(y_true, y_pred):
    pass

def calculate_rmse(y_true, y_pred):
    pass

def calculate_r2_score(y_true, y_pred):
    pass

def evaluate_forecasting_model(y_true, y_pred):
    pass

def compare_forecasting_models(results):
    pass
```

Use MAE and RMSE as core error metrics. Use MAPE only when actual values
are not zero or near zero and its limitations are understood. Report the
evaluation period and data split alongside the metrics.

## 6. Function contracts: inputs and outputs

Matching function names is not enough. Team members must also agree on
inputs, outputs and behavior.

For every shared function, document:

1.  Function name and purpose.
2.  Argument names, types and expected format.
3.  Return type and, for DataFrames, expected columns.
4.  Whether the function modifies its input or returns a copy.
5.  How missing, invalid or duplicate data is handled.
6.  Any assumptions, units, timezone and sorting requirements.

Example contract:

``` python
def predict_energy_consumption(model, X_test):
    # Generate predictions in the same row order as X_test.
    # Return one prediction per row, as a 1-D NumPy array.
    pass
```

Do not silently change a shared function's return type or column names.
Update the contract and all affected callers together.

## 7. Python environment and dependencies

All contributors should use the project's agreed Python version and
committed dependency file.

Create a local virtual environment on Windows PowerShell:

``` powershell
py -3.14 -m venv .venv

.\.venv\Scripts\Activate.ps1

python -m pip install --upgrade pip

pip install -r requirements.txt
```

If PowerShell blocks activation, run:

``` powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Each teammate creates their own `.venv`. Never share or commit a virtual
environment.

When dependencies change:

1.  Discuss whether the new dependency is required.
2.  Install and test it in the project environment.
3.  Update `requirements.txt` with the agreed versions.
4.  Commit the dependency-file change.
5.  Tell teammates to update their dependencies.

Do not independently use different library versions for the same shared
project environment.

## 8. Git and GitHub workflow

Do not push ordinary development work directly to `main`. Use one
task-specific branch per contribution.

Example workflow:

``` bash
git switch main
git pull origin main
git switch -c feature/data-quality-analysis

# Make and test your changes

git status
git add .
git commit -m "Add asset data quality analysis"
git push -u origin feature/data-quality-analysis
```

Then open a Pull Request on GitHub and request review before merging
into `main`.

### Branch naming

``` text
feature/data-cleaning
feature/data-quality-analysis
feature/feature-engineering
feature/baseline-forecasting
feature/random-forest-model
feature/anomaly-detection
feature/dashboard-backend
bugfix/missing-timestamp-handling
```

Rules:

-   Use task-specific branches, not permanent personal branches.
-   Pull the latest `main` before starting a new task.
-   Keep pull requests focused on one logical task.
-   Do not commit datasets, `.venv`, secrets or unrelated generated
    files.
-   Resolve merge conflicts carefully; do not overwrite another
    contributor's work without discussion.
-   The project lead reviews integration and coordinates changes to
    shared interfaces.

Commit message examples:

``` text
Add asset data quality analysis
Fix missing timestamp handling
Create lag and rolling features
Add baseline forecasting model
Document model evaluation results
```

## 9. `.gitignore` baseline

Use a shared `.gitignore` similar to:

``` gitignore
# Virtual environments
.venv/
venv/

# Python cache
__pycache__/
*.py[cod]

# Jupyter
.ipynb_checkpoints/

# Local datasets
data/raw/*
data/processed/*
!data/raw/.gitkeep
!data/processed/.gitkeep

# Generated model artifacts
models/*
!models/.gitkeep

# Secrets and local environment
.env

# OS files
.DS_Store
Thumbs.db
```

Important:

-   `.gitignore` prevents untracked matching files from being added; it
    does not automatically untrack files already committed.
-   Keep raw datasets in approved shared storage and document the
    dataset version and folder layout.
-   Do not commit large trained model files directly. Use agreed
    artifact storage or Git LFS when appropriate.
-   Never commit passwords, API keys, tokens or private credentials.
-   `.env.example` may contain placeholder variable names, but never
    real secrets.

## 10. Team responsibility allocation

Initial responsibility split for the three-member team:

  ---------------------------------------------------------------------------
  Member                  Primary responsibility  Main areas
  ----------------------- ----------------------- ---------------------------
  Project Lead (Member 1) Architecture, dataset   `feature_engineering.py`,
                          decisions, feature      integration across `src/`
                          engineering             
                          coordination, model     
                          integration, code       
                          review                  

  Member 2                Data cleaning, data     `preprocessing.py`,
                          quality analysis, EDA   `data_quality.py`, EDA
                          and visualizations      notebook

  Member 3                Forecasting research,   `forecasting.py`,
                          baseline models, model  `evaluation.py`,
                          training and evaluation forecasting notebooks
  ---------------------------------------------------------------------------

Anomaly detection can be developed jointly after the forecasting
pipeline is stable. This is an initial allocation; the team can
redistribute tasks, but every task should have one clearly responsible
owner.

## 11. Documentation and reporting rules

-   Put methodology, architecture, dataset explanations and team
    guidelines in `docs/`.
-   Put generated charts in `reports/figures/`.
-   Put model metrics in `reports/metrics/`.
-   Put experiment summaries in `reports/experiment_results/`.
-   Keep notebooks readable with Markdown explanations and clear
    outputs.
-   Record important decisions, assumptions, limitations and dataset
    filters.
-   Include the model's training period, validation/test period, target,
    features and metrics in experiment reports.

## 12. Definition of done for a contribution

Before opening a Pull Request, check:

-   [ ] The code follows the agreed folder and naming conventions.
-   [ ] Existing shared function names and contracts have been
    preserved.
-   [ ] The code has been tested on a relevant sample.
-   [ ] No absolute local file paths or personal machine settings are
    hard-coded.
-   [ ] No dataset, virtual environment, secret or unintended large
    artifact is included.
-   [ ] Relevant documentation or notebook explanations have been
    updated.
-   [ ] Notebook cells run in order, if a notebook was changed.
-   [ ] The branch is based on the latest relevant `main` changes.
-   [ ] The commit message describes the change clearly.
-   [ ] The Pull Request explains what changed and how it was tested.

## 13. Team onboarding checklist

Each teammate should confirm:

-   [ ] I have cloned the official GitHub repository.
-   [ ] I have the agreed folder structure.
-   [ ] I am using Python 3.14.
-   [ ] I have created my own `.venv`.
-   [ ] I have installed `requirements.txt`.
-   [ ] I have access to the agreed dataset version.
-   [ ] I understand the shared column names and data conventions.
-   [ ] I will use the canonical function names and contracts.
-   [ ] I will create task-specific branches.
-   [ ] I will submit Pull Requests instead of pushing development work
    directly to `main`.

## 14. Final team agreement

The goal of this document is consistency, not unnecessary restriction.

-   Experiment freely in notebooks.
-   Move stable, reusable logic into `src/energy_guard/`.
-   Keep model artifacts separate from source code.
-   Keep dashboard implementation separate from ML experimentation.
-   Document findings and decisions.
-   Coordinate changes to shared interfaces.
-   Review and test contributions before merging.

**If a team member wants to change a folder name, function name,
function signature, shared column convention or dependency, discuss it
with the team first. Update this guideline and the affected code in the
same reviewed change.**

This document is the common development reference for all Energy Guard
contributors.
