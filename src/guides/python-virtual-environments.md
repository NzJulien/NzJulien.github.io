---
title: Set up a Python project with a virtual environment
description: Give a project its own private set of packages, install into it safely, and record them in requirements.txt so the project runs the same way on any computer.
date: 2026-12-26
topics: [python, developer-tools]
level: Beginner
duration: 15 minutes
featured: true
testedWith: Python 3.12 and pip 24 on Ubuntu 24.04
outcome: Create a project folder with its own virtual environment, install a package into it, and save a `requirements.txt` file that rebuilds the same environment anywhere.
prerequisites:
  - Python 3.8 or newer. Step 1 checks this.
  - "A terminal: Terminal on macOS or Linux, PowerShell on Windows."
  - An internet connection, to download a package in step 5.
---

Every Python project needs packages, and different projects often need different versions of the same package. If you install everything into the one Python on your computer, one project's upgrade can break another, and on many Linux systems pip refuses to install there at all.

A **virtual environment** solves this. It is a folder inside your project that holds its own copy of pip and its own packages. Python looks there first while the environment is *active*, so each project keeps exactly what it needs.

<figure class="figure">
<img src="/assets/img/diagrams/venv.svg" alt="Diagram: the system Python sits at the top. Below it, two project folders, weather-app and quiz-bot, each contain a .venv folder with its own packages: weather-app has requests 2.34, quiz-bot has requests 2.31. The two environments don't affect each other." width="640" height="300">
<figcaption>Each project gets its own environment, so two projects can use different versions of the same package.</figcaption>
</figure>

Commands are shown for **macOS and Linux** first, then **Windows (PowerShell)** where they differ.

:::: step Check which Python you have
macOS and Linux:

```bash
python3 --version
```

Windows:

```powershell
py --version
```

::: expected
A version number of 3.8 or higher, for example:

```text
Python 3.12.3
```
:::

If the command isn't found, install Python from [python.org/downloads](https://www.python.org/downloads/) and open a new terminal. See [Troubleshooting](#troubleshooting) if it still isn't found.
::::

:::: step Create a folder for the project
The rest of this guide uses a project called `weather-app`. Use any name you like.

```bash
mkdir weather-app
cd weather-app
```

Every command from now on runs inside this folder.
::::

:::: step Create the virtual environment
macOS and Linux:

```bash
python3 -m venv .venv
```

Windows:

```powershell
py -m venv .venv
```

`-m venv` runs Python's built-in `venv` module, and `.venv` is the name of the folder it creates. The name `.venv` is a convention: most editors, including VS Code and PyCharm, detect a folder with that name automatically.

::: expected
The command prints nothing. A new `.venv` folder appears. On macOS and Linux it contains:

```text
bin  include  lib  lib64  pyvenv.cfg
```

On Windows you'll see `Include`, `Lib`, `Scripts` and `pyvenv.cfg`. The folder starts with a dot, so `ls` hides it: use `ls -a` to see it.
:::
::::

:::: step Activate the environment
Activating tells your terminal to use the environment's Python and pip.

macOS and Linux:

```bash
source .venv/bin/activate
```

Windows (PowerShell):

```powershell
.venv\Scripts\Activate.ps1
```

::: expected
Your prompt now starts with `(.venv)`. To confirm, ask Python where it lives:

```bash
python -c "import sys; print(sys.prefix)"
```

The answer should end in your project's `.venv` folder, for example `/home/you/weather-app/.venv`. While the environment is active, `python` and `pip` work on every system, with no `3` and no `py` needed.
:::

Activation only lasts for this terminal window. Open a new terminal and you'll need to activate again.
::::

:::: step Install a package
Install [Requests](https://requests.readthedocs.io/), a popular library for downloading web pages and calling web APIs:

```bash
python -m pip install requests
```

Writing `python -m pip` instead of plain `pip` guarantees that pip installs into the Python you're actually using.

::: expected
pip downloads Requests and the packages it depends on, then ends with a line like this. Your version numbers will probably be newer:

```text
Successfully installed certifi-2026.11.20 charset_normalizer-3.5.3 idna-3.22 requests-2.34.2 urllib3-2.8.1
```
:::

Check that the package works:

```bash
python -c "import requests; print(requests.__version__)"
```
::::

:::: step Record what you installed
Save the exact versions to a file:

```bash
python -m pip freeze > requirements.txt
```

::: expected
A new `requirements.txt` file lists every package in the environment with its exact version:

```txt
certifi==2026.11.20
charset-normalizer==3.5.3
idna==3.22
requests==2.34.2
urllib3==2.8.1
```
:::

Run this command again every time you install or upgrade a package, so the file stays accurate.
::::

:::: step Keep the environment out of Git
The `.venv` folder can be rebuilt from `requirements.txt` at any time, and it only works on the computer that made it. Don't commit it. Create a `.gitignore` file in the project folder containing:

```gitignore
.venv/
```

Commit `requirements.txt` instead.
::::

:::: step Leave, and come back later
When you're done working, run:

```bash
deactivate
```

The `(.venv)` disappears from your prompt. Next time, go to the project folder and activate again with the command from step 4. Your packages are still there.
::::

:::: step Rebuild the environment on another computer
After cloning or copying the project (without `.venv`), run:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

On Windows, use `py -m venv .venv` and `.venv\Scripts\Activate.ps1` for the first two lines.

::: expected
pip installs the same versions that are listed in `requirements.txt`, and the project runs exactly as it did on the first computer.
:::
::::

::: quiz After you activate a virtual environment, why does typing `python` run the environment's Python?
- [ ] Activation replaces the system Python with a copy from `.venv`
- [x] Activation puts the environment's `bin` folder (`Scripts` on Windows) at the front of your terminal's `PATH`
- [ ] pip edits a setting inside Python so it always reads from `.venv`
- [ ] The `.venv` folder name is special, and Python always checks it first

> When you type a command, your terminal searches the folders listed in the `PATH` variable, in order. Activation adds the environment's `bin` (or `Scripts`) folder to the front of that list, so its `python` and `pip` are found first. Nothing outside the project changes, and `deactivate` restores the old `PATH`. That is also why activation only lasts for one terminal window.
:::

## Troubleshooting

::: problem pip says `error: externally-managed-environment`
You ran pip **outside** a virtual environment, on a system where the operating system manages Python's packages (recent Ubuntu, Debian and Fedora all do this). Check that your prompt starts with `(.venv)`. If it doesn't, activate the environment (step 4) and run the command again.
:::

::: problem "ensurepip is not available" when creating the environment
On Debian and Ubuntu, the `venv` module is a separate package. Install it, then repeat step 3:

```bash
sudo apt install python3-venv
```

Delete any half-created `.venv` folder first with `rm -rf .venv`.
:::

::: problem PowerShell says "running scripts is disabled on this system"
Windows blocks PowerShell scripts, including `Activate.ps1`, by default. Allow scripts that you created or that are signed, for your user account only:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Then run the activate command again. If you'd rather not change this setting, use the Command Prompt (`cmd`) instead, where the command is `.venv\Scripts\activate.bat`.
:::

::: problem `python` or `py` isn't recognised, or opens the Microsoft Store
Python isn't installed, or Windows can't find it. Install it from python.org and tick **Add python.exe to PATH** in the installer. If the Microsoft Store still opens, turn off the `python.exe` and `python3.exe` entries under Settings › Apps › Advanced app settings › App execution aliases.
:::

::: problem `ModuleNotFoundError` for a package you just installed
The package went into one Python, and your code is running in another. Check both:

```bash
python -m pip --version
python -c "import sys; print(sys.executable)"
```

Both paths should point inside `.venv`. If you run code from an editor, choose the `.venv` interpreter there too. In VS Code, open the Command Palette and run **Python: Select Interpreter**.
:::

## Common mistakes

::: mistake Moving or renaming the project folder
A virtual environment stores the full path of the folder it was created in. After a move, activation and pip can fail with confusing errors. Delete `.venv` and rebuild it from `requirements.txt` as in step 9. It takes a few seconds.
:::

::: mistake Forgetting to update requirements.txt
If you install a package and don't run `pip freeze` again, the project works on your computer and fails everywhere else. Make updating `requirements.txt` part of installing anything.
:::

::: mistake Installing packages before activating
pip installs into whichever Python runs it. If the prompt doesn't show `(.venv)`, the package goes to the wrong place, or pip refuses as in the first troubleshooting entry.
:::

:::::: exercise Prove that two projects are isolated
Create a second project, `quiz-bot`, with its own environment, and install an older version of Requests there with `python -m pip install "requests==2.31.0"`. Then show that `weather-app` still has the newer version.

::: solution
```bash
cd ..
mkdir quiz-bot && cd quiz-bot
python3 -m venv .venv
source .venv/bin/activate
python -m pip install "requests==2.31.0"
python -c "import requests; print(requests.__version__)"   # 2.31.0
deactivate

cd ../weather-app
source .venv/bin/activate
python -c "import requests; print(requests.__version__)"   # still the newer version
```
:::
::::::

## Next steps

- Use your new environment to run the code in [Breadth-first search: how a program finds the shortest path](/articles/breadth-first-search/).
- The official [`venv` documentation](https://docs.python.org/3/library/venv.html) lists every option, such as `--upgrade-deps`, which updates pip as the environment is created.
- The Python Packaging User Guide covers the same workflow in more depth in [Install packages using pip and virtual environments](https://packaging.python.org/en/latest/guides/installing-using-pip-and-virtual-environments/).
