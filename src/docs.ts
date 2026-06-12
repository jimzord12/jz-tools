export const DOCS = `# jz-tools — CLI Reference

> Personal CLI tools for local development workflows.
> Package: @jimzord12/jz-tools | Binary: jz-tools

## Installation

    bun -g add @jimzord12/jz-tools
    # or
    npm i -g @jimzord12/jz-tools

## Commands

### git rename-branch

Rename a Git branch locally and on the remote.

Performs the full rename sequence: validates the old branch exists
and is not the default branch, renames locally, pushes the new name
to the remote, and deletes the old remote branch. Prints team-update
instructions on success.

    jz-tools git rename-branch <oldBranch> <newBranch> [options]

**Arguments:**
  oldBranch   The existing local branch name
  newBranch   The new branch name

**Options:**
  -r, --remote <remote>   Remote name (default: origin)
  -b, --base <branch>     Base branch for team-update instructions (default: main)
  --dry-run               Print git commands without executing them

**Examples:**
  jz-tools git rename-branch old-feature new-feature
  jz-tools git rename-branch old-feature new-feature --remote upstream
  jz-tools git rename-branch old-feature new-feature --base develop
  jz-tools git rename-branch old-feature new-feature --dry-run

**Exit codes:**
  0  Success
  1  Validation or execution error

---

### img crop

Crop an image by removing pixels from one or more sides.

Supports pixels (50 or 50px) and percentages (10%). Percentages are
relative to the image dimension (height for --top/--bottom, width for
--left/--right). At least one side must be specified.

The output file defaults to <name>-cropped.<ext> in the same directory.

    jz-tools img crop <image> [options]

**Arguments:**
  image   Path to the image file

**Options:**
  -t, --top <amount>      Amount to crop from the top
  -b, --bottom <amount>   Amount to crop from the bottom
  -l, --left <amount>     Amount to crop from the left
  -r, --right <amount>    Amount to crop from the right
  -o, --output <path>     Output file path (default: <name>-cropped.<ext>)

**Amount format:** <number>[px|%]
  50      50 pixels
  50px    50 pixels (explicit)
  10%     10 percent of that dimension

**Examples:**
  jz-tools img crop photo.png --bottom 25%
  jz-tools img crop photo.png --top 50 --bottom 50
  jz-tools img crop photo.png --left 10% --right 10% --output trimmed.png

**Exit codes:**
  0  Success
  1  Invalid input or processing error

---

## Programmatic API

The package also exports functions for use in TypeScript/JavaScript:

    import { renameGitBranch, cropImage } from '@jimzord12/jz-tools';

### renameGitBranch(git, oldBranch, newBranch, options?)

Renames a branch. Accepts a GitClient interface for DI/testing.

### cropImage(client, inputPath, options)

Crops an image. Accepts an ImageClient interface for DI/testing.

## Notes

- Runtime: Node.js or Bun
- Module: ESM
- License: MIT
`;
