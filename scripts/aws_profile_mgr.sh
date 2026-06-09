#!/bin/bash

# Function to display current status
show_current() {
    echo "----------------------------------------"
    echo -e "Current AWS_PROFILE env var: \033[1;32m${AWS_PROFILE:-default}\033[0m"
    if command -v aws &> /dev/null; then
        echo "Active AWS CLI Identity:"
        aws sts get-caller-identity --output table 2>/dev/null || echo "  (Unable to authenticate with current profile)"
    fi
    echo "----------------------------------------"
}

# Function to list existing profiles
list_profiles() {
    echo "Available profiles in your config:"
    if [ -f ~/.aws/config ]; then
        grep '\[profile' ~/.aws/config | awk -F' ' '{print $2}' | tr -d ']'
        grep '\[default\]' ~/.aws/config > /dev/null && echo "default"
    else
        echo "  No AWS config file found."
    fi
}

# Main menu
clear
show_current

echo "What would you like to do?"
echo "1) Switch current profile (for this session)"
echo "2) Add/Configure a new profile"
echo "3) List all profiles"
echo "4) Exit"
read -p "Select an option [1-4]: " choice

case $choice in
    1)
        echo ""
        list_profiles
        echo ""
        read -p "Enter the name of the profile to switch to: " target_profile
        
        # Verify if it exists (optional check)
        if [[ -n "$target_profile" ]]; then
            # Note: Exporting within a script execution only affects the script. 
            # To affect your actual shell, you need to source this script.
            export AWS_PROFILE="$target_profile"
            echo -e "\n\033[1;34mAction Required:\033[0m To apply this to your current terminal, you must run this script using 'source':"
            echo -e "  \033[1;33msource ./aws_profile_mgr.sh\033[0m"
            echo -e "\nProfile temporarily set to: $AWS_PROFILE"
        fi
        ;;
        
    2)
        echo ""
        read -p "Enter the name for your new profile: " new_profile
        if [[ -z "$new_profile" ]]; then
            echo "Profile name cannot be empty."
            exit 1
        fi
        # Run the native AWS configure command for the specific profile
        aws configure --profile "$new_profile"
        ;;
        
    3)
        echo ""
        list_profiles
        ;;
        
    4)
        echo "Goodbye!"
        exit 0
        ;;
        
    *)
        echo "Invalid option."
        ;;
esac
